import fs from "node:fs";
import path from "node:path";

export type WorkspaceRoots = {
  contentRoot: string;
  translatedRoot: string;
};

const CONTENT_MARKER = path.join("files", "en-us");
const TRANSLATED_MARKER = path.join("files", "ja");

function isDirectory(target: string): boolean {
  try {
    return fs.statSync(target).isDirectory();
  } catch {
    return false;
  }
}

function describeRootProblem(
  root: string,
  markerRel: string,
  label: string,
): string | undefined {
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

function assertWorkspaceStructure(roots: WorkspaceRoots): void {
  const problems = [
    describeRootProblem(roots.contentRoot, CONTENT_MARKER, "content"),
    describeRootProblem(
      roots.translatedRoot,
      TRANSLATED_MARKER,
      "translated-content",
    ),
  ].filter((problem): problem is string => problem !== undefined);

  if (problems.length === 0) {
    return;
  }

  throw new Error(
    [
      ...problems,
      "名前だけの空フォルダや無関係なディレクトリは使えません。mdn/content と mdn/translated-content を fork して clone し、MDN_CONTENT_ROOT / MDN_TRANSLATED_CONTENT_ROOT を絶対パスで指定するか、兄弟ディレクトリに配置してください。",
    ].join("\n"),
  );
}

/**
 * mdn/content と mdn/translated-content のルートを解決する。
 * - 両方の環境変数があればそれを使用（どちらか一方のみは不可）
 * - なければカレントディレクトリの兄弟に content / translated-content がある前提
 * - 解決したルートには files/en-us と files/ja がディレクトリとして存在する必要がある
 */
export function resolveWorkspaceRoots(
  cwd: string = process.cwd(),
): WorkspaceRoots {
  const envContent = process.env.MDN_CONTENT_ROOT;
  const envTranslated = process.env.MDN_TRANSLATED_CONTENT_ROOT;

  if (envContent || envTranslated) {
    if (!envContent || !envTranslated) {
      throw new Error(
        "MDN_CONTENT_ROOT と MDN_TRANSLATED_CONTENT_ROOT は両方とも指定してください（片方のみは不可）。",
      );
    }
    const roots = {
      contentRoot: path.resolve(envContent),
      translatedRoot: path.resolve(envTranslated),
    };
    assertWorkspaceStructure(roots);
    return roots;
  }

  const siblingContent = path.resolve(cwd, "..", "content");
  const siblingTranslated = path.resolve(cwd, "..", "translated-content");

  if (isDirectory(siblingContent) && isDirectory(siblingTranslated)) {
    const roots = {
      contentRoot: siblingContent,
      translatedRoot: siblingTranslated,
    };
    assertWorkspaceStructure(roots);
    return roots;
  }

  throw new Error(
    "content と translated-content の場所が判別できません。リポジトリを兄弟に配置するか、MDN_CONTENT_ROOT / MDN_TRANSLATED_CONTENT_ROOT を設定してください。",
  );
}
