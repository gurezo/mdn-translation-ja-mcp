import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { resolveWorkspaceRoots } from "./workspace.js";

const prevContent = process.env.MDN_CONTENT_ROOT;
const prevTranslated = process.env.MDN_TRANSLATED_CONTENT_ROOT;

let tempDirs: string[] = [];

afterEach(() => {
  if (prevContent === undefined) {
    delete process.env.MDN_CONTENT_ROOT;
  } else {
    process.env.MDN_CONTENT_ROOT = prevContent;
  }
  if (prevTranslated === undefined) {
    delete process.env.MDN_TRANSLATED_CONTENT_ROOT;
  } else {
    process.env.MDN_TRANSLATED_CONTENT_ROOT = prevTranslated;
  }
  for (const dir of tempDirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  tempDirs = [];
});

function makeTempParent(prefix: string): string {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(parent);
  return parent;
}

function makeValidRoots(parent: string): {
  content: string;
  translated: string;
} {
  const content = path.join(parent, "content");
  const translated = path.join(parent, "translated-content");
  fs.mkdirSync(path.join(content, "files", "en-us"), { recursive: true });
  fs.mkdirSync(path.join(translated, "files", "ja"), { recursive: true });
  return { content, translated };
}

describe("resolveWorkspaceRoots", () => {
  it("環境変数が両方ある場合はそれを使う", () => {
    const parent = makeTempParent("mdn-ws-env-");
    const { content, translated } = makeValidRoots(parent);
    process.env.MDN_CONTENT_ROOT = content;
    process.env.MDN_TRANSLATED_CONTENT_ROOT = translated;
    const r = resolveWorkspaceRoots();
    expect(r.contentRoot).toBe(content);
    expect(r.translatedRoot).toBe(translated);
  });

  it("兄弟ディレクトリに content / translated-content があれば解決する", () => {
    delete process.env.MDN_CONTENT_ROOT;
    delete process.env.MDN_TRANSLATED_CONTENT_ROOT;
    const parent = makeTempParent("mdn-ws-sib-");
    const { content, translated } = makeValidRoots(parent);
    const mcp = path.join(parent, "mcp");
    fs.mkdirSync(mcp);
    const r = resolveWorkspaceRoots(mcp);
    expect(r.contentRoot).toBe(content);
    expect(r.translatedRoot).toBe(translated);
  });

  it("環境変数が存在しないパスを指すと失敗する", () => {
    const parent = makeTempParent("mdn-ws-missing-");
    process.env.MDN_CONTENT_ROOT = path.join(parent, "content");
    process.env.MDN_TRANSLATED_CONTENT_ROOT = path.join(
      parent,
      "translated-content",
    );
    expect(() => resolveWorkspaceRoots()).toThrow(/ルートが見つかりません/);
  });

  it("環境変数が空フォルダを指すと失敗する", () => {
    const parent = makeTempParent("mdn-ws-empty-env-");
    const content = path.join(parent, "content");
    const translated = path.join(parent, "translated-content");
    fs.mkdirSync(content);
    fs.mkdirSync(translated);
    process.env.MDN_CONTENT_ROOT = content;
    process.env.MDN_TRANSLATED_CONTENT_ROOT = translated;
    expect(() => resolveWorkspaceRoots()).toThrow(/files\/en-us/);
    expect(() => resolveWorkspaceRoots()).toThrow(/files\/ja/);
  });

  it("兄弟の空フォルダを誤検出しない", () => {
    delete process.env.MDN_CONTENT_ROOT;
    delete process.env.MDN_TRANSLATED_CONTENT_ROOT;
    const parent = makeTempParent("mdn-ws-empty-sib-");
    fs.mkdirSync(path.join(parent, "content"));
    fs.mkdirSync(path.join(parent, "translated-content"));
    const mcp = path.join(parent, "mcp");
    fs.mkdirSync(mcp);
    let message = "";
    try {
      resolveWorkspaceRoots(mcp);
    } catch (err) {
      message = err instanceof Error ? err.message : String(err);
    }
    expect(message).toMatch(/files\/en-us/);
    expect(message).not.toMatch(/判別できません/);
  });

  it("兄弟に無関係な同名ディレクトリがあっても誤検出しない", () => {
    delete process.env.MDN_CONTENT_ROOT;
    delete process.env.MDN_TRANSLATED_CONTENT_ROOT;
    const parent = makeTempParent("mdn-ws-unrelated-");
    const content = path.join(parent, "content");
    const translated = path.join(parent, "translated-content");
    fs.mkdirSync(path.join(content, "src"), { recursive: true });
    fs.mkdirSync(path.join(translated, "docs"), { recursive: true });
    const mcp = path.join(parent, "mcp");
    fs.mkdirSync(mcp);
    expect(() => resolveWorkspaceRoots(mcp)).toThrow(
      /files\/en-us ディレクトリがありません/,
    );
  });
});
