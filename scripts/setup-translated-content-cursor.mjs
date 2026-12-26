#!/usr/bin/env node
/**
 * translated-content/.cursor/ に mcp.json を生成する。
 * Rule は任意（--with-rules）。Skill は任意（--with-skills）。
 * Rules / Skills は MCP 本体の利用に必須ではない。
 *
 * 用法（mdn-translation-ja-mcp リポジトリルートで）:
 *   node scripts/setup-translated-content-cursor.mjs
 *   node scripts/setup-translated-content-cursor.mjs /path/to/translated-content
 *   node scripts/setup-translated-content-cursor.mjs --with-rules
 *   node scripts/setup-translated-content-cursor.mjs --with-skills
 *   node scripts/setup-translated-content-cursor.mjs --with-rules --with-skills
 *   node scripts/setup-translated-content-cursor.mjs --with-rules /path/to/translated-content
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const WORKFLOW_SKILL_NAME = "mdn-translation-workflow";

/**
 * @param {string[]} args
 * @returns {{ withRules: boolean; withSkills: boolean; translatedRootArg: string | undefined }}
 */
export function parseSetupArgs(args) {
  let withRules = false;
  let withSkills = false;
  /** @type {string | undefined} */
  let translatedRootArg;
  for (const arg of args) {
    if (arg === "--with-rules") {
      withRules = true;
      continue;
    }
    if (arg === "--with-skills") {
      withSkills = true;
      continue;
    }
    if (arg.startsWith("-")) {
      throw new Error(`不明なオプションです: ${arg}`);
    }
    if (translatedRootArg !== undefined) {
      throw new Error(
        `translated-content のパスは1つだけ指定してください: ${arg}`,
      );
    }
    translatedRootArg = arg;
  }
  return { withRules, withSkills, translatedRootArg };
}

/**
 * @param {string} src
 * @param {string} dest
 */
function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(from, to);
      continue;
    }
    fs.copyFileSync(from, to);
  }
}

/**
 * @param {{
 *   mcpRepoRoot: string;
 *   translatedRoot: string;
 *   contentRoot: string;
 *   distIndex: string;
 *   withRules?: boolean;
 *   withSkills?: boolean;
 * }} opts
 * @returns {{
 *   mcpJsonPath: string;
 *   ruleDest: string | undefined;
 *   skillDest: string | undefined;
 *   contentRootExists: boolean;
 * }}
 */
export function setupTranslatedContentCursor(opts) {
  const {
    mcpRepoRoot,
    translatedRoot,
    contentRoot,
    distIndex,
    withRules = false,
    withSkills = false,
  } = opts;

  if (!fs.existsSync(distIndex)) {
    throw new Error(
      "dist/index.js がありません。先に mdn-translation-ja-mcp で npm run build を実行してください。",
    );
  }

  if (
    !fs.existsSync(translatedRoot) ||
    !fs.statSync(translatedRoot).isDirectory()
  ) {
    throw new Error(
      `translated-content が見つかりません: ${translatedRoot}\n第1引数に translated-content のパスを指定してください。`,
    );
  }

  const cursorDir = path.join(translatedRoot, ".cursor");
  fs.mkdirSync(cursorDir, { recursive: true });

  const mcpJson = {
    mcpServers: {
      "mdn-translation-ja": {
        command: "node",
        args: [distIndex],
        env: {
          MDN_CONTENT_ROOT: contentRoot,
          MDN_TRANSLATED_CONTENT_ROOT: translatedRoot,
        },
      },
    },
  };

  const mcpJsonPath = path.join(cursorDir, "mcp.json");
  fs.writeFileSync(
    mcpJsonPath,
    `${JSON.stringify(mcpJson, null, 2)}\n`,
    "utf8",
  );

  /** @type {string | undefined} */
  let ruleDest;
  if (withRules) {
    const rulesDir = path.join(cursorDir, "rules");
    fs.mkdirSync(rulesDir, { recursive: true });
    const ruleSrc = path.join(
      mcpRepoRoot,
      "integrations",
      "cursor",
      "rules",
      "01-mdn-mcp-tools.mdc",
    );
    ruleDest = path.join(rulesDir, "01-mdn-mcp-tools.mdc");
    fs.copyFileSync(ruleSrc, ruleDest);
  }

  /** @type {string | undefined} */
  let skillDest;
  if (withSkills) {
    const skillSrc = path.join(
      mcpRepoRoot,
      "integrations",
      "cursor",
      "skills",
      WORKFLOW_SKILL_NAME,
    );
    skillDest = path.join(cursorDir, "skills", WORKFLOW_SKILL_NAME);
    copyDirRecursive(skillSrc, skillDest);
  }

  return {
    mcpJsonPath,
    ruleDest,
    skillDest,
    contentRootExists: fs.existsSync(contentRoot),
  };
}

function runCli() {
  const mcpRepoRoot = path.join(__dirname, "..");
  const defaultTranslated = path.join(mcpRepoRoot, "..", "translated-content");
  const defaultContent = path.join(mcpRepoRoot, "..", "content");
  const distIndex = path.join(mcpRepoRoot, "dist", "index.js");

  let withRules;
  let withSkills;
  let translatedRootArg;
  try {
    ({ withRules, withSkills, translatedRootArg } = parseSetupArgs(
      process.argv.slice(2),
    ));
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  }

  const translatedRoot = path.resolve(translatedRootArg ?? defaultTranslated);
  const contentRoot = path.resolve(
    process.env.MDN_CONTENT_ROOT ?? defaultContent,
  );

  let result;
  try {
    result = setupTranslatedContentCursor({
      mcpRepoRoot,
      translatedRoot,
      contentRoot,
      distIndex,
      withRules,
      withSkills,
    });
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  }

  console.log("生成しました:");
  console.log(`  ${result.mcpJsonPath}`);
  if (result.ruleDest !== undefined) {
    console.log(`  ${result.ruleDest}`);
  }
  if (result.skillDest !== undefined) {
    console.log(`  ${result.skillDest}`);
  }
  console.log("");
  console.log("次の手順:");
  console.log("  1. Cursor で translated-content をワークスペースとして開く");
  console.log("  2. Cursor を再読み込み（ウィンドウのリロード）");
  console.log(
    "  3. 設定 > MCP でサーバー mdn-translation-ja が有効・接続済みか確認",
  );
  console.log(
    "  4. 標準手順は MCP Prompt（mdn_translate / mdn_sync / mdn_review）を使う（npm start は不要）",
  );
  if (!withRules || !withSkills) {
    console.log("");
    console.log(
      "Rules / Skills は任意です。MCP サーバー登録だけで基本フローは実行できます。",
    );
  }
  if (!withRules) {
    console.log(
      "Rule はコピーしていません。エージェントがツール名をシェルと誤認する場合は --with-rules を付けて再実行してください。",
    );
  }
  if (!withSkills) {
    console.log(
      "Skill はコピーしていません。Cursor の Skill ピッカーから手順を開きたい場合は --with-skills を付けて再実行してください。",
    );
  }
  if (!result.contentRootExists) {
    console.warn("");
    console.warn(`警告: content リポジトリが見つかりません: ${contentRoot}`);
    console.warn(
      "mdn_trans_commit_get 等で必要です。MDN_CONTENT_ROOT を見直してください。",
    );
  }
}

const invoked = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (invoked === fileURLToPath(import.meta.url)) {
  runCli();
}
