import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";

import { MCP_SERVER_INSTRUCTIONS } from "./mcp-server-instructions.js";
import { registerTranslationPrompts } from "./prompts/register.js";
import { registerGuidelineResources } from "./resources/register.js";
import { getPackageVersion } from "./shared/paths.js";
import { resolveWorkspaceRoots } from "./shared/workspace.js";
import { mdnTransStart } from "./tools/trans-start.js";
import { mdnTransCommitGet } from "./tools/commit-get.js";
import { mdnTransReplaceGlossary } from "./tools/replace-glossary.js";
import { mdnTransReview } from "./tools/review.js";

function toolText(body: string, structuredContent: Record<string, unknown>) {
  return {
    content: [{ type: "text" as const, text: body }],
    structuredContent,
  };
}

export function createMcpServer(): McpServer {
  const server = new McpServer(
    {
      name: "mdn-translation-ja-mcp",
      version: getPackageVersion(),
    },
    {
      instructions: MCP_SERVER_INSTRUCTIONS,
      capabilities: {},
    },
  );

  server.registerTool(
    "mdn_trans_start",
    {
      title: "翻訳開始（原文コピーのみ）",
      description:
        "Wiki 定義: content の files/en-us/<category>/<slug...>/index.md を、同じ階層の translated-content 側 files/ja/<category>/<slug...>/index.md にコピーするのみ（URL 側の /docs/ セグメントはファイルパスには現れない）。翻訳・_redirects・他ファイル編集は行わない。",
      inputSchema: {
        url: z
          .string()
          .describe("https://developer.mozilla.org/en-US/docs/... 形式の URL"),
        overwrite: z
          .boolean()
          .optional()
          .describe("true のとき、既存の翻訳ファイルを上書きします"),
      },
    },
    async ({ url, overwrite }) => {
      const roots = resolveWorkspaceRoots();
      const r = mdnTransStart(roots, { url, overwrite });
      return toolText(r.message, {
        tool: "mdn_trans_start",
        sourceFile: r.sourceFile,
        destFile: r.destFile,
        sourceRel: r.sourceRel,
        destRel: r.destRel,
      });
    },
  );

  server.registerTool(
    "mdn_trans_commit_get",
    {
      title: "sourceCommit の取得と反映",
      description:
        "content リポジトリで該当原文の最新コミットを取得し、翻訳ファイルのフロントマターに l10n.sourceCommit を書き込みます。",
      inputSchema: {
        url: z
          .string()
          .describe("https://developer.mozilla.org/en-US/docs/... 形式の URL"),
      },
    },
    async ({ url }) => {
      const roots = resolveWorkspaceRoots();
      const r = await mdnTransCommitGet(roots, { url });
      return toolText(r.message, {
        tool: "mdn_trans_commit_get",
        jaFile: r.jaFile,
        sourceCommit: r.sourceCommit,
      });
    },
  );

  server.registerTool(
    "mdn_trans_replace_glossary",
    {
      title: "glossary マクロの第2引数補完",
      description:
        '指定した翻訳ファイル内の {{glossary("id")}} を、用語データに基づき {{glossary("id", "表示")}} に置換します。',
      inputSchema: {
        jaFile: z
          .string()
          .describe(
            "translated-content 内のパス（絶対パス、または files/ja/ からの相対）、または https://developer.mozilla.org/en-US/docs/... 形式の URL",
          ),
      },
    },
    async ({ jaFile }) => {
      const roots = resolveWorkspaceRoots();
      const r = mdnTransReplaceGlossary(roots, { jaFile });
      const skipped =
        r.skipped.length > 0
          ? `\n未置換（用語未定義）: ${r.skipped.join(", ")}\n未定義の用語は Resource mdn://glossary を読んで訳語を確認してください。確認後、{{glossary("id", "表示")}} の第 2 引数を人手で入れてください。このツールは訳語を新規決定しません。`
          : "";
      return toolText(`${r.message}${skipped}`, {
        tool: "mdn_trans_replace_glossary",
        jaFile: r.jaFile,
        replaced: r.replaced,
        skipped: r.skipped,
      });
    },
  );

  server.registerTool(
    "mdn_trans_review",
    {
      title: "翻訳のガイドライン機械レビュー（読み取りのみ）",
      description:
        "ガイドライン機械チェック（表記・文体・l10n メタデータ・glossary マクロ等。ルールは mdn://data/review-rules と同じ JSON）を翻訳ファイルに対して実行します。サーバーは対象ファイルへ一切書き込みません（readOnlyHint）。エージェントはレビュー結果を理由に当該ファイルを編集・整形・追記してはならない。ユーザーが「修正して」等と明示した場合のみ編集してよい。",
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
      },
      inputSchema: {
        jaFile: z
          .string()
          .describe(
            "読み取り対象。translated-content 内のパス（絶対パス、または files/ja/ からの相対）、または https://developer.mozilla.org/en-US/docs/... 形式の URL。このファイルは変更しない。",
          ),
      },
    },
    async ({ jaFile }) => {
      const roots = resolveWorkspaceRoots();
      const r = mdnTransReview(roots, { jaFile });
      return toolText(r.message, {
        tool: "mdn_trans_review",
        readsFileOnly: true,
        mustNotModifyReviewedFile: true,
        jaFile: r.jaFile,
        findings: r.findings,
        summaryBySkill: r.summaryBySkill,
      });
    },
  );

  registerGuidelineResources(server);
  registerTranslationPrompts(server);

  return server;
}
