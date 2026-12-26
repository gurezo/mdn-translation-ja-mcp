import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { mdnTransReview } from "./review.js";

describe("mdnTransReview", () => {
  let parent: string | undefined;
  const writeSpy = vi.spyOn(fs, "writeFileSync");

  afterEach(() => {
    if (parent !== undefined) {
      fs.rmSync(parent, { recursive: true, force: true });
      parent = undefined;
    }
    writeSpy.mockClear();
  });

  it("対象ファイルを読み取るのみで writeFileSync しない", () => {
    parent = fs.mkdtempSync(path.join(os.tmpdir(), "mdn-review-"));
    const translatedRoot = path.join(parent, "translated-content");
    const jaRel = "files/ja/glossary/symbol/index.md";
    const jaPath = path.join(translatedRoot, jaRel);
    fs.mkdirSync(path.dirname(jaPath), { recursive: true });
    fs.writeFileSync(
      jaPath,
      "---\ntitle: x\nl10n:\n  sourceCommit: abc123\n---\n本文はOK\n",
      "utf8",
    );
    writeSpy.mockClear();

    mdnTransReview(
      {
        contentRoot: path.join(parent, "content"),
        translatedRoot,
      },
      { jaFile: jaRel },
    );

    expect(writeSpy).not.toHaveBeenCalled();
  });

  it("文体 NG と sourceCommit 欠落を検出する", () => {
    parent = fs.mkdtempSync(path.join(os.tmpdir(), "mdn-review-"));
    const translatedRoot = path.join(parent, "translated-content");
    const jaRel = "files/ja/web/api/audio_session_api/index.md";
    const jaPath = path.join(translatedRoot, jaRel);
    fs.mkdirSync(path.dirname(jaPath), { recursive: true });
    fs.writeFileSync(
      jaPath,
      '---\ntitle: Audio\n---\n下さい確認して {{glossary("foo")}}\n',
      "utf8",
    );

    const r = mdnTransReview(
      {
        contentRoot: path.join(parent, "content"),
        translatedRoot,
      },
      { jaFile: jaRel },
    );

    const ruleIds = r.findings.map((f) => f.ruleId);
    expect(ruleIds).toContain("STYLE_HIRAGANA_NG_SHITASAI");
    expect(ruleIds).toContain("STYLE_L10N_METADATA");
    expect(ruleIds).toContain("GLOSSARY_SINGLE_ARG");
    expect(r.summaryBySkill["japanese-style"]).toBeGreaterThanOrEqual(1);
    expect(r.summaryBySkill["mozilla-l10n-glossary"]).toBe(1);
    expect(r.message).toContain("## japanese-style");
  });

  it("出力先頭が検出件数で、読み取り専用制約は1回だけ含む", () => {
    parent = fs.mkdtempSync(path.join(os.tmpdir(), "mdn-review-"));
    const translatedRoot = path.join(parent, "translated-content");
    const jaRel = "files/ja/web/api/audio_session_api/index.md";
    const jaPath = path.join(translatedRoot, jaRel);
    fs.mkdirSync(path.dirname(jaPath), { recursive: true });
    fs.writeFileSync(
      jaPath,
      '---\ntitle: Audio\n---\n下さい確認して {{glossary("foo")}}\n',
      "utf8",
    );

    const r = mdnTransReview(
      {
        contentRoot: path.join(parent, "content"),
        translatedRoot,
      },
      { jaFile: jaRel },
    );

    const lines = r.message.split("\n");
    expect(lines[0]).toBe(`検出件数: ${r.findings.length}`);
    expect(lines[1]).toBe(`レビュー対象: ${jaPath}`);
    expect(r.message).toContain("READ-ONLY:");
    expect(r.message).toContain(
      "レビュー結果を理由に編集・保存してはいけません",
    );
    expect(r.message.split("READ-ONLY:").length - 1).toBe(1);
    expect(r.message).toContain("意訳の自然さ等は人手確認が必要です");
    expect(r.message).not.toContain("このツールはファイルを書き込みません");
    expect(r.message).not.toContain("========================================");
  });

  it("MDN URL を jaFile に渡しても対象ファイルを読み取る", () => {
    parent = fs.mkdtempSync(path.join(os.tmpdir(), "mdn-review-"));
    const translatedRoot = path.join(parent, "translated-content");
    const jaRel = "files/ja/glossary/symbol/index.md";
    const jaPath = path.join(translatedRoot, jaRel);
    fs.mkdirSync(path.dirname(jaPath), { recursive: true });
    fs.writeFileSync(
      jaPath,
      "---\ntitle: x\nl10n:\n  sourceCommit: abc123\n---\n本文はOK\n",
      "utf8",
    );
    writeSpy.mockClear();

    const r = mdnTransReview(
      {
        contentRoot: path.join(parent, "content"),
        translatedRoot,
      },
      {
        jaFile: "https://developer.mozilla.org/en-US/docs/Glossary/Symbol",
      },
    );

    expect(r.jaFile).toBe(jaPath);
    expect(writeSpy).not.toHaveBeenCalled();
  });
});
