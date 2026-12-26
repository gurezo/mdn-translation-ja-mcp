/**
 * npm の bin 対象へ実行権限を付ける。tsc 出力は 0644 のため、npx 起動前に必要。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const bins = [
  path.join(root, "dist", "index.js"),
  path.join(root, "dist", "http.js"),
  path.join(root, "scripts", "doctor.mjs"),
];

for (const file of bins) {
  const mode = fs.statSync(file).mode;
  fs.chmodSync(file, mode | 0o111);
}
