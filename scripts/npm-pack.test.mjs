import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const execFileAsync = promisify(execFile);
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const REQUIRED_PACK_FILES = [
  "dist/index.js",
  "dist/http.js",
  "dist/shared/data/glossary-terms.json",
  "dist/shared/data/prohibited-expressions.json",
  "dist/shared/data/review-rules.json",
  ".agents/skills/editorial-guideline/references/editorial-guideline.md",
  ".agents/skills/l10n-guideline/references/l10n-guideline.md",
  ".agents/skills/japanese-style/references/style-rules.md",
  ".agents/skills/mozilla-l10n-glossary/references/glossary-excerpt.md",
  ".agents/skills/mozilla-l10n-glossary/references/glossary-lookup.md",
  "scripts/doctor.mjs",
  "package.json",
  "LICENSE",
  "README.md",
  "THIRD_PARTY.md",
];

/**
 * npm pack は prepack のログを stdout に混ぜることがある。
 * @param {string} stdout
 * @returns {{ filename: string; files: { path: string }[] }}
 */
function parsePackJson(stdout) {
  const start = stdout.indexOf("[");
  if (start === -1) {
    throw new Error("npm pack --json の出力を解釈できません");
  }
  const parsed = JSON.parse(stdout.slice(start));
  if (!Array.isArray(parsed) || parsed[0] === undefined) {
    throw new Error("npm pack --json の出力を解釈できません");
  }
  return parsed[0];
}

describe("npm pack", () => {
  it("公開物に bin・JSON データ・ガイドラインが入る", async () => {
    const { stdout } = await execFileAsync(
      "npm",
      ["pack", "--dry-run", "--json", "--ignore-scripts=false"],
      {
        cwd: root,
        encoding: "utf8",
        maxBuffer: 10 * 1024 * 1024,
      },
    );
    const packed = parsePackJson(stdout);
    const files = packed.files.map((file) => file.path);
    for (const required of REQUIRED_PACK_FILES) {
      expect(files).toContain(required);
    }
    expect(files).not.toContain("dist/data/glossary-terms.json");
    expect(files.some((file) => file.startsWith("src/"))).toBe(false);
  });
});

describe("packed stdio server", () => {
  /** @type {string} */
  let tempDir;
  /** @type {string} */
  let packedRoot;
  /** @type {Client} */
  let client;
  /** @type {StdioClientTransport} */
  let transport;

  beforeAll(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "mdn-npm-pack-"));
    const { stdout } = await execFileAsync(
      "npm",
      ["pack", "--json", "--pack-destination", tempDir],
      {
        cwd: root,
        encoding: "utf8",
        maxBuffer: 10 * 1024 * 1024,
      },
    );
    const packed = parsePackJson(stdout);
    const tarball = path.join(tempDir, packed.filename);
    await execFileAsync("tar", ["-xzf", tarball, "-C", tempDir]);
    packedRoot = path.join(tempDir, "package");
    fs.symlinkSync(
      path.join(root, "node_modules"),
      path.join(packedRoot, "node_modules"),
    );

    const contentRoot = path.join(tempDir, "content");
    const translatedRoot = path.join(tempDir, "translated-content");
    fs.mkdirSync(path.join(contentRoot, "files", "en-us"), { recursive: true });
    fs.mkdirSync(path.join(translatedRoot, "files", "ja"), { recursive: true });

    const distIndex = path.join(packedRoot, "dist", "index.js");
    transport = new StdioClientTransport({
      command: distIndex,
      args: [],
      cwd: packedRoot,
      stderr: "pipe",
      env: {
        MDN_CONTENT_ROOT: contentRoot,
        MDN_TRANSLATED_CONTENT_ROOT: translatedRoot,
      },
    });
    client = new Client({ name: "npm-pack-stdio", version: "0.0.0" });
    await client.connect(transport);
  }, 60_000);

  afterAll(async () => {
    await client?.close();
    await transport?.close();
    if (tempDir) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("bin に shebang と実行権限がある", () => {
    for (const rel of ["dist/index.js", "dist/http.js", "scripts/doctor.mjs"]) {
      const file = path.join(packedRoot, rel);
      const text = fs.readFileSync(file, "utf8");
      expect(text.startsWith("#!/usr/bin/env node\n")).toBe(true);
      expect(fs.statSync(file).mode & 0o111).not.toBe(0);
    }
  });

  it("パックした dist/index.js が stdio で initialize できる", async () => {
    const version = client.getServerVersion();
    expect(version?.name).toBe("mdn-translation-ja-mcp");
    expect(version?.version).toBe("1.0.0");

    const listed = await client.listTools();
    expect(listed.tools.map((tool) => tool.name).sort()).toEqual(
      [
        "mdn_trans_commit_get",
        "mdn_trans_replace_glossary",
        "mdn_trans_review",
        "mdn_trans_start",
      ].sort(),
    );

    const editorial = await client.readResource({
      uri: "mdn://guidelines/editorial",
    });
    expect(
      editorial.contents.some(
        (content) => "text" in content && content.text.length > 0,
      ),
    ).toBe(true);
  });
});
