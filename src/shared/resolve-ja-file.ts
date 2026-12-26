import path from "node:path";

import { docUrlToEnUsContentRelativePath } from "./mdn-url-resolve.js";
import type { WorkspaceRoots } from "./workspace.js";

const HTTP_URL_RE = /^https?:\/\//i;

function jaRelativePathFromMdnUrl(url: string): string {
  const enRel = docUrlToEnUsContentRelativePath(url);
  return enRel.replace(/^files\/en-us\//i, "files/ja/");
}

/**
 * translated-content 内の絶対パス、files/ja/ からの相対パス、
 * または MDN ドキュメント URL を正規化する。
 * ルート外へのパスは拒否する。
 */
export function resolveJaFile(roots: WorkspaceRoots, jaFile: string): string {
  const input = jaFile.trim();
  const p = HTTP_URL_RE.test(input)
    ? path.join(roots.translatedRoot, jaRelativePathFromMdnUrl(input))
    : path.isAbsolute(input)
      ? input
      : path.join(roots.translatedRoot, input);
  const normalized = path.normalize(p);
  const base = path.resolve(roots.translatedRoot);
  if (!normalized.startsWith(base + path.sep) && normalized !== base) {
    throw new Error(
      `指定パスは translated-content の外に出ています: ${jaFile}`,
    );
  }
  return normalized;
}
