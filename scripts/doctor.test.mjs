import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { afterEach, describe, expect, it } from "vitest";

import { formatDoctorReport, parseNodeMajor, runDoctor } from "./doctor.mjs";

const execFileAsync = promisify(execFile);
const doctorScript = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "doctor.mjs",
);

/** @type {string[]} */
let tempDirs = [];

afterEach(() => {
  for (const dir of tempDirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  tempDirs = [];
});

function makeTempParent(prefix) {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(parent);
  return parent;
}

function makeLayout({
  withDist = true,
  withMarkers = true,
  withGit = true,
} = {}) {
  const parent = makeTempParent("mdn-doctor-");
  const mcpRepoRoot = path.join(parent, "mcp");
  const cwd = mcpRepoRoot;
  const contentRoot = path.join(parent, "content");
  const translatedRoot = path.join(parent, "translated-content");
  fs.mkdirSync(mcpRepoRoot, { recursive: true });
  if (withDist) {
    fs.mkdirSync(path.join(mcpRepoRoot, "dist"), { recursive: true });
    fs.writeFileSync(path.join(mcpRepoRoot, "dist", "index.js"), "export {}\n");
    fs.writeFileSync(path.join(mcpRepoRoot, "dist", "http.js"), "export {}\n");
  }
  if (withMarkers) {
    fs.mkdirSync(path.join(contentRoot, "files", "en-us"), { recursive: true });
    fs.mkdirSync(path.join(translatedRoot, "files", "ja"), { recursive: true });
  } else {
    fs.mkdirSync(contentRoot, { recursive: true });
    fs.mkdirSync(translatedRoot, { recursive: true });
  }
  if (withGit) {
    fs.mkdirSync(path.join(contentRoot, ".git"));
  }
  return { parent, mcpRepoRoot, cwd, contentRoot, translatedRoot };
}

function resultById(results, id) {
  return results.find((result) => result.id === id);
}

describe("parseNodeMajor", () => {
  it("先頭のメジャー番号を返す", () => {
    expect(parseNodeMajor("24.1.0")).toBe(24);
    expect(parseNodeMajor("22.11.0")).toBe(22);
  });
});

describe("runDoctor", () => {
  it("前提が揃っていればすべて OK になる", () => {
    const layout = makeLayout();
    const results = runDoctor({
      mcpRepoRoot: layout.mcpRepoRoot,
      cwd: layout.cwd,
      env: {},
      nodeVersion: "24.1.0",
    });
    expect(results.every((result) => result.ok)).toBe(true);
    expect(formatDoctorReport(results)).toContain(
      "問題は見つかりませんでした。",
    );
  });

  it("Node が 24 未満なら NG と次の操作を出す", () => {
    const layout = makeLayout();
    const results = runDoctor({
      mcpRepoRoot: layout.mcpRepoRoot,
      cwd: layout.cwd,
      env: {},
      nodeVersion: "22.11.0",
    });
    const node = resultById(results, "node");
    expect(node?.ok).toBe(false);
    expect(node?.next).toMatch(/Node\.js 24/);
    expect(formatDoctorReport(results)).toContain("次の操作:");
  });

  it("dist が無いと NG になる", () => {
    const layout = makeLayout({ withDist: false });
    const results = runDoctor({
      mcpRepoRoot: layout.mcpRepoRoot,
      cwd: layout.cwd,
      env: {},
      nodeVersion: "24.0.0",
    });
    const dist = resultById(results, "dist");
    expect(dist?.ok).toBe(false);
    expect(dist?.next).toMatch(/npm run build/);
  });

  it("兄弟の空フォルダを誤検出しない", () => {
    const layout = makeLayout({ withMarkers: false });
    const results = runDoctor({
      mcpRepoRoot: layout.mcpRepoRoot,
      cwd: layout.cwd,
      env: {},
      nodeVersion: "24.0.0",
    });
    const workspace = resultById(results, "workspace");
    expect(workspace?.ok).toBe(false);
    expect(workspace?.detail).toMatch(/files\/en-us/);
    expect(workspace?.detail).toMatch(/files\/ja/);
  });

  it("content が git リポジトリでないと NG になる", () => {
    const layout = makeLayout({ withGit: false });
    const results = runDoctor({
      mcpRepoRoot: layout.mcpRepoRoot,
      cwd: layout.cwd,
      env: {},
      nodeVersion: "24.0.0",
    });
    const git = resultById(results, "git");
    expect(git?.ok).toBe(false);
    expect(git?.next).toMatch(/git clone/);
  });

  it("環境変数が片方だけなら NG になる", () => {
    const layout = makeLayout();
    const results = runDoctor({
      mcpRepoRoot: layout.mcpRepoRoot,
      cwd: layout.cwd,
      env: { MDN_CONTENT_ROOT: layout.contentRoot },
      nodeVersion: "24.0.0",
    });
    const workspace = resultById(results, "workspace");
    expect(workspace?.ok).toBe(false);
    expect(workspace?.detail).toMatch(/片方のみは不可/);
  });

  it("環境変数の空フォルダを誤検出しない", () => {
    const layout = makeLayout({ withMarkers: false });
    const results = runDoctor({
      mcpRepoRoot: layout.mcpRepoRoot,
      cwd: layout.cwd,
      env: {
        MDN_CONTENT_ROOT: layout.contentRoot,
        MDN_TRANSLATED_CONTENT_ROOT: layout.translatedRoot,
      },
      nodeVersion: "24.0.0",
    });
    const workspace = resultById(results, "workspace");
    expect(workspace?.ok).toBe(false);
    expect(workspace?.detail).toMatch(/files\/en-us/);
  });

  it("問題が複数あっても一括で報告する", () => {
    const layout = makeLayout({
      withDist: false,
      withMarkers: false,
      withGit: false,
    });
    const results = runDoctor({
      mcpRepoRoot: layout.mcpRepoRoot,
      cwd: layout.cwd,
      env: {},
      nodeVersion: "20.0.0",
    });
    expect(resultById(results, "node")?.ok).toBe(false);
    expect(resultById(results, "dist")?.ok).toBe(false);
    expect(resultById(results, "workspace")?.ok).toBe(false);
    expect(resultById(results, "git")?.ok).toBe(false);
  });
});

describe("doctor CLI", () => {
  it("問題があるとき終了コード 1 で日本語の対処を出す", async () => {
    const layout = makeLayout({ withDist: false, withGit: false });
    const env = { ...process.env };
    delete env.MDN_CONTENT_ROOT;
    delete env.MDN_TRANSLATED_CONTENT_ROOT;
    try {
      await execFileAsync(process.execPath, [doctorScript], {
        cwd: layout.cwd,
        env,
        encoding: "utf8",
      });
      throw new Error("doctor は失敗するはず");
    } catch (err) {
      if (err instanceof Error && err.message === "doctor は失敗するはず") {
        throw err;
      }
      const failure = /** @type {{ code?: number; stdout?: string }} */ (err);
      expect(failure.code).toBe(1);
      expect(failure.stdout).toMatch(/\[NG\]/);
      expect(failure.stdout).toMatch(/次の操作:/);
    }
  });
});
