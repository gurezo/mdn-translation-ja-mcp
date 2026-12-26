/**
 * docs:build の出力に、公開に必要な HTML と静的 asset があることを確認する。
 * あわせて、トップの公開案内・リンク表示名と、既知の 404 リンクが再発していないかを見る。
 * TypeDoc の Defined in に HEAD SHA が入るため、docs/ 全体のバイト一致は見ない。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const docsDir = path.join(root, "docs");

const requiredFiles = [
  "index.html",
  "assets/style.css",
  "assets/main.js",
  "assets/search.js",
  "assets/navigation.js",
  "assets/icons.svg",
  "documents/MCP-native_Architecture.html",
];

const requiredHtmlDirs = ["documents", "functions"];

const publicDocsHostPath = "gurezo.net/mdn-translation-ja-mcp";
const staleTopNotice = "GitHub Pages（TypeDoc）";
const sourcePathLinkText =
  /^(?:site|architecture|examples|integrations)\/.+\.(?:md|json)$|^THIRD_PARTY\.md$/;
const brokenArchitectureHrefs = ["../media/mcp", "../media/cursor"];

function isNonEmptyFile(file) {
  try {
    const stat = fs.statSync(file);
    return stat.isFile() && stat.size > 0;
  } catch {
    return false;
  }
}

function hasHtml(dir) {
  try {
    return fs.readdirSync(dir).some((name) => name.endsWith(".html"));
  } catch {
    return false;
  }
}

function readDocsFile(rel) {
  return fs.readFileSync(path.join(docsDir, rel), "utf8");
}

function collectAnchorTexts(html) {
  const texts = [];
  const pattern = /<a\b[^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of html.matchAll(pattern)) {
    texts.push(match[1].replace(/<[^>]+>/g, "").trim());
  }
  return texts;
}

const missing = [];
const problems = [];

for (const rel of requiredFiles) {
  if (!isNonEmptyFile(path.join(docsDir, rel))) {
    missing.push(rel);
  }
}

for (const rel of requiredHtmlDirs) {
  if (!hasHtml(path.join(docsDir, rel))) {
    missing.push(`${rel}/*.html`);
  }
}

if (missing.length > 0) {
  console.error("docs に必要なファイルがありません:");
  for (const item of missing) {
    console.error(`- ${item}`);
  }
  process.exit(1);
}

const indexHtml = readDocsFile("index.html");
if (!indexHtml.includes(publicDocsHostPath)) {
  problems.push(`docs/index.html に公開先 ${publicDocsHostPath} がありません`);
}
if (indexHtml.includes(staleTopNotice)) {
  problems.push(
    `docs/index.html に古い案内「${staleTopNotice}」が残っています`,
  );
}

const sourcePathLabels = collectAnchorTexts(indexHtml).filter((text) =>
  sourcePathLinkText.test(text),
);
if (sourcePathLabels.length > 0) {
  problems.push(
    `docs/index.html のリンク文字がソースパスのままです: ${[...new Set(sourcePathLabels)].join(", ")}`,
  );
}

const architectureHtml = readDocsFile("documents/MCP-native_Architecture.html");
for (const href of brokenArchitectureHrefs) {
  if (architectureHtml.includes(`href="${href}"`)) {
    problems.push(
      `docs/documents/MCP-native_Architecture.html に 404 になるリンク ${href} があります`,
    );
  }
}

if (problems.length > 0) {
  console.error("docs の公開内容が現行の案内と一致しません:");
  for (const item of problems) {
    console.error(`- ${item}`);
  }
  process.exit(1);
}
