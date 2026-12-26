import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { resolveJaFile } from "./resolve-ja-file.js";

describe("resolveJaFile", () => {
  let parent: string | undefined;

  afterEach(() => {
    if (parent !== undefined) {
      fs.rmSync(parent, { recursive: true, force: true });
      parent = undefined;
    }
  });

  function roots() {
    parent = fs.mkdtempSync(path.join(os.tmpdir(), "mdn-jafile-"));
    const contentRoot = path.join(parent, "content");
    const translatedRoot = path.join(parent, "translated-content");
    fs.mkdirSync(translatedRoot, { recursive: true });
    return { contentRoot, translatedRoot };
  }

  it("相対パスを translated-content 配下へ解決する", () => {
    const r = roots();
    const jaRel = path.join("files", "ja", "glossary", "symbol", "index.md");
    const resolved = resolveJaFile(r, jaRel);
    expect(resolved).toBe(path.join(r.translatedRoot, jaRel));
  });

  it("配下の絶対パスを受け入れる", () => {
    const r = roots();
    const abs = path.join(
      r.translatedRoot,
      "files",
      "ja",
      "glossary",
      "symbol",
      "index.md",
    );
    expect(resolveJaFile(r, abs)).toBe(path.normalize(abs));
  });

  it("相対パスでのルート外脱出を拒否する", () => {
    const r = roots();
    expect(() => resolveJaFile(r, path.join("..", "outside.md"))).toThrow(
      /translated-content の外/,
    );
  });

  it("ルート外の絶対パスを拒否する", () => {
    const r = roots();
    expect(() => resolveJaFile(r, path.join(parent!, "outside.md"))).toThrow(
      /translated-content の外/,
    );
  });

  it("Glossary の MDN URL を files/ja 配下へ解決する", () => {
    const r = roots();
    expect(
      resolveJaFile(
        r,
        "https://developer.mozilla.org/en-US/docs/Glossary/Symbol",
      ),
    ).toBe(
      path.join(
        r.translatedRoot,
        "files",
        "ja",
        "glossary",
        "symbol",
        "index.md",
      ),
    );
  });

  it("Web/API の MDN URL も files/ja 配下へ解決する", () => {
    const r = roots();
    expect(
      resolveJaFile(
        r,
        "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API",
      ),
    ).toBe(
      path.join(
        r.translatedRoot,
        "files",
        "ja",
        "web",
        "api",
        "fetch_api",
        "index.md",
      ),
    );
  });

  it("末尾スラッシュ付きの MDN URL を受け入れる", () => {
    const r = roots();
    expect(
      resolveJaFile(
        r,
        "https://developer.mozilla.org/en-US/docs/Glossary/Symbol/",
      ),
    ).toBe(
      path.join(
        r.translatedRoot,
        "files",
        "ja",
        "glossary",
        "symbol",
        "index.md",
      ),
    );
  });

  it("developer.mozilla.org 以外の URL はエラー", () => {
    const r = roots();
    expect(() =>
      resolveJaFile(r, "https://example.com/en-US/docs/Glossary/Symbol"),
    ).toThrow(/developer\.mozilla\.org/);
  });

  it("/en-US/docs/ が含まれない URL はエラー", () => {
    const r = roots();
    expect(() =>
      resolveJaFile(r, "https://developer.mozilla.org/en-US/plus/"),
    ).toThrow(/\/en-US\/docs\//);
  });
});
