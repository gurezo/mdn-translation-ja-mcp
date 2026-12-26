import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { loadGlossaryTerms } from "../shared/load-glossary-terms.js";
import { getGlossaryTermsPath } from "../shared/paths.js";
import { mdnTransReplaceGlossary } from "./replace-glossary.js";

describe("mdnTransReplaceGlossary", () => {
  let parent: string | undefined;
  const writeSpy = vi.spyOn(fs, "writeFileSync");

  afterEach(() => {
    if (parent !== undefined) {
      fs.rmSync(parent, { recursive: true, force: true });
      parent = undefined;
    }
    writeSpy.mockClear();
  });

  function setupJa(body: string) {
    parent = fs.mkdtempSync(path.join(os.tmpdir(), "mdn-gl-"));
    const contentRoot = path.join(parent, "content");
    const translatedRoot = path.join(parent, "translated-content");
    const jaRel = "files/ja/glossary/e2e_glossary/index.md";
    const jaPath = path.join(translatedRoot, jaRel);
    fs.mkdirSync(path.dirname(jaPath), { recursive: true });
    fs.writeFileSync(jaPath, body, "utf8");
    writeSpy.mockClear();
    return { contentRoot, translatedRoot, jaRel, jaPath };
  }

  it("既知の 1 引数 glossary を置換して保存する", () => {
    const { contentRoot, translatedRoot, jaRel, jaPath } = setupJa(
      '本文 {{glossary("compile")}} と {{glossary("unknown_term_xyz")}}\n',
    );

    const r = mdnTransReplaceGlossary(
      { contentRoot, translatedRoot },
      { jaFile: jaRel },
    );

    expect(r.replaced).toBe(1);
    expect(r.skipped).toContain("unknown_term_xyz");
    expect(r.jaFile).toBe(jaPath);
    expect(writeSpy).toHaveBeenCalled();
    const next = fs.readFileSync(jaPath, "utf8");
    expect(next).toContain('{{glossary("compile", "Compile (コンパイル)")}}');
    expect(next).toContain('{{glossary("unknown_term_xyz")}}');
  });

  it("置換対象が無いときは書き込まない", () => {
    const { contentRoot, translatedRoot, jaRel } = setupJa(
      "本文に glossary マクロはありません。\n",
    );

    const r = mdnTransReplaceGlossary(
      { contentRoot, translatedRoot },
      { jaFile: jaRel },
    );

    expect(r.replaced).toBe(0);
    expect(r.skipped).toEqual([]);
    expect(writeSpy).not.toHaveBeenCalled();
  });

  it("MDN URL を jaFile に渡しても対象ファイルを置換する", () => {
    const { contentRoot, translatedRoot, jaPath } = setupJa(
      '本文 {{glossary("compile")}}\n',
    );

    const r = mdnTransReplaceGlossary(
      { contentRoot, translatedRoot },
      {
        jaFile:
          "https://developer.mozilla.org/en-US/docs/Glossary/E2E_glossary",
      },
    );

    expect(r.replaced).toBe(1);
    expect(r.jaFile).toBe(jaPath);
    expect(fs.readFileSync(jaPath, "utf8")).toContain(
      '{{glossary("compile", "Compile (コンパイル)")}}',
    );
  });

  it("HTML と Glossary マクロを用語 JSON に照合して置換する", () => {
    const { contentRoot, translatedRoot, jaRel, jaPath } = setupJa(
      '本文 {{Glossary("HTML")}} と {{glossary("user agent")}}\n',
    );

    const r = mdnTransReplaceGlossary(
      { contentRoot, translatedRoot },
      { jaFile: jaRel },
    );

    expect(r.replaced).toBe(2);
    expect(r.skipped).toEqual([]);
    const next = fs.readFileSync(jaPath, "utf8");
    expect(next).toContain('{{Glossary("HTML", "HTML")}}');
    expect(next).toContain(
      '{{glossary("user agent", "ユーザーエージェント")}}',
    );
  });

  it("glossary-terms.json の browser はブラウザーである", () => {
    const glossary = loadGlossaryTerms(getGlossaryTermsPath());
    expect(glossary.terms.browser?.secondArg).toBe("ブラウザー");
    expect(Object.keys(glossary.terms).length).toBeGreaterThan(10);
  });
});
