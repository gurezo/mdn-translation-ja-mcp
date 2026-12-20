import fs from "node:fs";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { createMcpServer } from "../create-mcp-server.js";
import { MCP_SERVER_INSTRUCTIONS } from "../mcp-server-instructions.js";
import { TRANSLATION_PROMPTS } from "./catalog.js";
import { MCP_TOOL_NAMES, TRANSLATION_RESOURCE_URIS } from "./messages.js";

const SAMPLE_URL = "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API";
const SAMPLE_JA_FILE = "files/ja/web/api/fetch_api/index.md";
const CURSOR_PATH_RE = /(^|[/\\])\.cursor([/\\]|$)/;
const PROMPT_NAMES = [
  "mdn_trans_commit_get",
  "mdn_trans_replace_glossary",
  "mdn_trans_review",
  "mdn_trans_start",
  "mdn_translate",
] as const;
const HUMAN_REVIEW_MARKERS = [
  "意訳の自然さ",
  "メソッド名が翻訳されていないか",
  "STYLE_KATAKANA_AND_GLOSSARY_CONSISTENCY",
  "STYLE_LIST_AND_PROCEDURE_VOICE",
  "findings（報告のみ",
] as const;

async function connectTestClient() {
  const server = createMcpServer();
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "prompt-test", version: "0.0.0" });
  await Promise.all([
    server.connect(serverTransport),
    client.connect(clientTransport),
  ]);
  return { client, server };
}

function promptText(result: Awaited<ReturnType<Client["getPrompt"]>>): string {
  return result.messages
    .map((m) => ("text" in m.content ? m.content.text : ""))
    .join("\n");
}

describe("MCP translation prompts", () => {
  let client: Client;
  let server: ReturnType<typeof createMcpServer>;
  const writeSpy = vi.spyOn(fs, "writeFileSync");

  beforeAll(async () => {
    const pair = await connectTestClient();
    client = pair.client;
    server = pair.server;
  });

  afterEach(() => {
    writeSpy.mockClear();
  });

  afterAll(async () => {
    writeSpy.mockRestore();
    await client.close();
    await server.close();
  });

  it("prompts/list で 5 件を列挙する", async () => {
    const listed = await client.listPrompts();
    const names = listed.prompts.map((p) => p.name).sort();
    expect(names).toEqual(
      TRANSLATION_PROMPTS.map((p) => p.name)
        .slice()
        .sort(),
    );
    expect(names).toEqual([...PROMPT_NAMES]);
    expect(names).not.toContain("mdn_sync");
    expect(names).not.toContain("mdn_review");
  });

  it("list の title / description / 必須引数がカタログと一致する", async () => {
    const listed = await client.listPrompts();
    const byName = new Map(listed.prompts.map((p) => [p.name, p]));

    for (const entry of TRANSLATION_PROMPTS) {
      const listedEntry = byName.get(entry.name);
      expect(listedEntry?.title).toBe(entry.title);
      expect(listedEntry?.description).toBe(entry.description);
      const argNames = (listedEntry?.arguments ?? []).map((a) => a.name);
      expect(argNames).toEqual(entry.args.map((a) => a.name));
      for (const arg of listedEntry?.arguments ?? []) {
        expect(arg.required).toBe(true);
      }
    }
  });

  it("prompts/get で引数が本文に埋め込まれる", async () => {
    const translate = promptText(
      await client.getPrompt({
        name: "mdn_translate",
        arguments: { url: SAMPLE_URL },
      }),
    );
    expect(translate).toContain(SAMPLE_URL);

    const start = promptText(
      await client.getPrompt({
        name: "mdn_trans_start",
        arguments: { url: SAMPLE_URL },
      }),
    );
    expect(start).toContain(SAMPLE_URL);

    const commitGet = promptText(
      await client.getPrompt({
        name: "mdn_trans_commit_get",
        arguments: { url: SAMPLE_URL },
      }),
    );
    expect(commitGet).toContain(SAMPLE_URL);
    expect(commitGet).toContain("再翻訳しない");

    const glossary = promptText(
      await client.getPrompt({
        name: "mdn_trans_replace_glossary",
        arguments: { jaFile: SAMPLE_JA_FILE },
      }),
    );
    expect(glossary).toContain(SAMPLE_JA_FILE);

    const review = promptText(
      await client.getPrompt({
        name: "mdn_trans_review",
        arguments: { jaFile: SAMPLE_JA_FILE },
      }),
    );
    expect(review).toContain(SAMPLE_JA_FILE);
  });

  it("mdn_translate だけが全 Tool 名と Resource URI を含む", async () => {
    const translate = promptText(
      await client.getPrompt({
        name: "mdn_translate",
        arguments: { url: SAMPLE_URL },
      }),
    );
    for (const tool of MCP_TOOL_NAMES) {
      expect(translate).toContain(tool);
    }
    for (const uri of TRANSLATION_RESOURCE_URIS) {
      expect(translate).toContain(uri);
    }
    expect(translate).toContain("Prompt `mdn_trans_review`");
    for (const marker of HUMAN_REVIEW_MARKERS) {
      expect(translate).not.toContain(marker);
    }
  });

  it("単機能 Prompt は対応する Tool を MCP として呼ぶ", async () => {
    const cases = [
      {
        name: "mdn_trans_start",
        arguments: { url: SAMPLE_URL },
        tool: "mdn_trans_start",
      },
      {
        name: "mdn_trans_commit_get",
        arguments: { url: SAMPLE_URL },
        tool: "mdn_trans_commit_get",
      },
      {
        name: "mdn_trans_replace_glossary",
        arguments: { jaFile: SAMPLE_JA_FILE },
        tool: "mdn_trans_replace_glossary",
      },
      {
        name: "mdn_trans_review",
        arguments: { jaFile: SAMPLE_JA_FILE },
        tool: "mdn_trans_review",
      },
    ] as const;

    for (const entry of cases) {
      const body = promptText(
        await client.getPrompt({
          name: entry.name,
          arguments: { ...entry.arguments },
        }),
      );
      expect(body).toContain(entry.tool);
      expect(body).toContain("シェルコマンド");
      for (const uri of TRANSLATION_RESOURCE_URIS) {
        expect(body).not.toContain(uri);
      }
    }
  });

  it("人手確認 5 点は mdn_trans_review だけにある", async () => {
    const review = promptText(
      await client.getPrompt({
        name: "mdn_trans_review",
        arguments: { jaFile: SAMPLE_JA_FILE },
      }),
    );
    for (const marker of HUMAN_REVIEW_MARKERS) {
      expect(review).toContain(marker);
    }
    expect(review).toContain("編集・保存してはならない");
  });

  it("Prompt 本文とサーバー指示に .cursor パスを含まない", async () => {
    const bodies = [
      MCP_SERVER_INSTRUCTIONS,
      promptText(
        await client.getPrompt({
          name: "mdn_translate",
          arguments: { url: SAMPLE_URL },
        }),
      ),
      promptText(
        await client.getPrompt({
          name: "mdn_trans_start",
          arguments: { url: SAMPLE_URL },
        }),
      ),
      promptText(
        await client.getPrompt({
          name: "mdn_trans_commit_get",
          arguments: { url: SAMPLE_URL },
        }),
      ),
      promptText(
        await client.getPrompt({
          name: "mdn_trans_replace_glossary",
          arguments: { jaFile: SAMPLE_JA_FILE },
        }),
      ),
      promptText(
        await client.getPrompt({
          name: "mdn_trans_review",
          arguments: { jaFile: SAMPLE_JA_FILE },
        }),
      ),
    ];

    for (const body of bodies) {
      expect(body).not.toMatch(CURSOR_PATH_RE);
      expect(body).not.toContain(".cursor/");
    }
  });

  it("サーバー指示は Prompt 名へ誘導し Cursor Skill を参照しない", () => {
    expect(MCP_SERVER_INSTRUCTIONS).toContain("mdn_translate");
    expect(MCP_SERVER_INSTRUCTIONS).toContain("mdn_trans_start");
    expect(MCP_SERVER_INSTRUCTIONS).toContain("mdn_trans_commit_get");
    expect(MCP_SERVER_INSTRUCTIONS).toContain("mdn_trans_replace_glossary");
    expect(MCP_SERVER_INSTRUCTIONS).toContain("mdn_trans_review");
    expect(MCP_SERVER_INSTRUCTIONS).not.toContain("mdn_sync");
    expect(MCP_SERVER_INSTRUCTIONS).not.toContain("mdn_review");
    expect(MCP_SERVER_INSTRUCTIONS).not.toContain("mdn-translation-workflow");
  });

  it("prompts/get はファイルへ書き込まず messages だけ返す", async () => {
    writeSpy.mockClear();
    const result = await client.getPrompt({
      name: "mdn_translate",
      arguments: { url: SAMPLE_URL },
    });
    expect(writeSpy).not.toHaveBeenCalled();
    expect(result.messages.length).toBe(1);
    expect(result.messages[0]?.role).toBe("user");
    const content = result.messages[0]?.content;
    expect(content && "type" in content && content.type).toBe("text");
  });
});
