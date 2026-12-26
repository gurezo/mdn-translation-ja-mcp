#!/usr/bin/env node
/**
 * 設定・環境を事前診断する。ビルド前でも実行できる。
 *
 * 用法（mdn-translation-ja-mcp リポジトリルートで）:
 *   npm run doctor
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MIN_NODE_MAJOR = 24;
const CONTENT_MARKER = path.join("files", "en-us");
const TRANSLATED_MARKER = path.join("files", "ja");

/**
 * @param {string} version
 * @returns {number}
 */
export function parseNodeMajor(version) {
  const major = Number.parseInt(String(version).split(".")[0] ?? "", 10);
  return Number.isFinite(major) ? major : 0;
}

/**
 * @param {string} target
 * @returns {boolean}
 */
function isDirectory(target) {
  try {
    return fs.statSync(target).isDirectory();
  } catch {
    return false;
  }
}

/**
 * @param {string} root
 * @returns {boolean}
 */
function isGitRepo(root) {
  try {
    const stat = fs.statSync(path.join(root, ".git"));
    return stat.isDirectory() || stat.isFile();
  } catch {
    return false;
  }
}

/**
 * @param {string} root
 * @param {string} markerRel
 * @param {string} label
 * @returns {string | undefined}
 */
function describeRootProblem(root, markerRel, label) {
  if (!fs.existsSync(root)) {
    return `${label} のルートが見つかりません: ${root}`;
  }
  if (!isDirectory(root)) {
    return `${label} のルートがディレクトリではありません: ${root}`;
  }
  const marker = path.join(root, markerRel);
  if (!isDirectory(marker)) {
    return `${label} のルートに ${markerRel} ディレクトリがありません: ${root}`;
  }
  return undefined;
}

/**
 * @typedef {{
 *   id: string;
 *   ok: boolean;
 *   summary: string;
 *   detail?: string;
 *   next?: string;
 * }} CheckResult
 */

/**
 * @param {{
 *   mcpRepoRoot?: string;
 *   cwd?: string;
 *   env?: NodeJS.ProcessEnv;
 *   nodeVersion?: string;
 * }} [options]
 * @returns {CheckResult[]}
 */
export function runDoctor(options = {}) {
  const mcpRepoRoot =
    options.mcpRepoRoot ??
    path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
  const cwd = options.cwd ?? process.cwd();
  const env = options.env ?? process.env;
  const nodeVersion = options.nodeVersion ?? process.versions.node;

  /** @type {CheckResult[]} */
  const results = [];

  const major = parseNodeMajor(nodeVersion);
  if (major >= MIN_NODE_MAJOR) {
    results.push({
      id: "node",
      ok: true,
      summary: `Node.js ${nodeVersion} (>=${MIN_NODE_MAJOR})`,
    });
  } else {
    results.push({
      id: "node",
      ok: false,
      summary: `Node.js ${nodeVersion} は要件を満たしません`,
      detail: `package.json の engines は node >= ${MIN_NODE_MAJOR} です。`,
      next: "Node.js 24 以上（LTS 推奨）をインストールしてから再実行してください。",
    });
  }

  const distIndex = path.join(mcpRepoRoot, "dist", "index.js");
  const distHttp = path.join(mcpRepoRoot, "dist", "http.js");
  const missingDist = [distIndex, distHttp].filter(
    (file) => !fs.existsSync(file),
  );
  if (missingDist.length === 0) {
    results.push({
      id: "dist",
      ok: true,
      summary: "dist/index.js と dist/http.js があります",
    });
  } else {
    results.push({
      id: "dist",
      ok: false,
      summary: "ビルド成果物がありません",
      detail: missingDist.map((file) => `見つかりません: ${file}`).join("\n"),
      next: "リポジトリルートで npm install と npm run build を実行してください。",
    });
  }

  const envContent = env.MDN_CONTENT_ROOT;
  const envTranslated = env.MDN_TRANSLATED_CONTENT_ROOT;
  /** @type {string | undefined} */
  let contentRoot;
  /** @type {string | undefined} */
  let translatedRoot;

  if (envContent || envTranslated) {
    if (!envContent || !envTranslated) {
      results.push({
        id: "workspace",
        ok: false,
        summary: "環境変数が片方だけ指定されています",
        detail:
          "MDN_CONTENT_ROOT と MDN_TRANSLATED_CONTENT_ROOT は両方とも指定してください（片方のみは不可）。",
        next: "両方を絶対パスで設定するか、両方とも未設定にして兄弟ディレクトリ解決を使ってください。",
      });
    } else {
      contentRoot = path.resolve(envContent);
      translatedRoot = path.resolve(envTranslated);
    }
  } else {
    contentRoot = path.resolve(cwd, "..", "content");
    translatedRoot = path.resolve(cwd, "..", "translated-content");
  }

  if (contentRoot !== undefined && translatedRoot !== undefined) {
    const problems = [
      describeRootProblem(contentRoot, CONTENT_MARKER, "content"),
      describeRootProblem(
        translatedRoot,
        TRANSLATED_MARKER,
        "translated-content",
      ),
    ].filter((problem) => problem !== undefined);

    if (problems.length === 0) {
      results.push({
        id: "workspace",
        ok: true,
        summary:
          "content / translated-content と files/en-us / files/ja があります",
        detail: `content: ${contentRoot}\ntranslated-content: ${translatedRoot}`,
      });
    } else {
      results.push({
        id: "workspace",
        ok: false,
        summary: "content / translated-content の配置を確認できません",
        detail: problems.join("\n"),
        next: "mdn/content と mdn/translated-content を fork して clone し、環境変数を絶対パスで指定するか、mdn-translation-ja-mcp の兄弟に配置してください。名前だけの空フォルダは使えません。",
      });
    }
  }

  if (contentRoot !== undefined && isDirectory(contentRoot)) {
    if (isGitRepo(contentRoot)) {
      results.push({
        id: "git",
        ok: true,
        summary: "content は git リポジトリです",
      });
    } else {
      results.push({
        id: "git",
        ok: false,
        summary: "content が git リポジトリではありません",
        detail: `${contentRoot} に .git がありません。mdn_trans_commit_get はローカルの git 履歴を読みます。`,
        next: "fork した mdn/content を git clone し直してください。",
      });
    }
  } else {
    results.push({
      id: "git",
      ok: false,
      summary: "content が git リポジトリか確認できません",
      detail:
        contentRoot === undefined
          ? "content のルートが未解決です。"
          : `content のルートが見つかりません: ${contentRoot}`,
      next: "先に content の配置を直し、fork した mdn/content を git clone してください。",
    });
  }

  return results;
}

/**
 * @param {CheckResult[]} results
 * @returns {string}
 */
export function formatDoctorReport(results) {
  const lines = ["mdn-translation-ja-mcp doctor", ""];
  for (const result of results) {
    lines.push(`[${result.ok ? "OK" : "NG"}] ${result.summary}`);
    if (result.detail) {
      for (const detailLine of result.detail.split("\n")) {
        lines.push(`     ${detailLine}`);
      }
    }
    if (!result.ok && result.next) {
      lines.push(`     次の操作: ${result.next}`);
    }
  }
  const failed = results.filter((result) => !result.ok).length;
  lines.push("");
  if (failed === 0) {
    lines.push("問題は見つかりませんでした。");
  } else {
    lines.push(
      `${failed} 件の問題があります。上記の次の操作を行ってください。`,
    );
  }
  return lines.join("\n");
}

function runCli() {
  const results = runDoctor();
  console.log(formatDoctorReport(results));
  process.exit(results.some((result) => !result.ok) ? 1 : 0);
}

const invoked = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (invoked === fileURLToPath(import.meta.url)) {
  runCli();
}
