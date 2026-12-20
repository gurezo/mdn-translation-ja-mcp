export type TranslationPromptArg = {
  name: string;
  required: boolean;
  description: string;
};

export type TranslationPromptEntry = {
  name: string;
  title: string;
  description: string;
  args: readonly TranslationPromptArg[];
};

const URL_ARG: TranslationPromptArg = {
  name: "url",
  required: true,
  description: "https://developer.mozilla.org/en-US/docs/... 形式の URL",
};

const JA_FILE_ARG: TranslationPromptArg = {
  name: "jaFile",
  required: true,
  description:
    "translated-content 内のパス（絶対パス、または files/ja/ からの相対）",
};

/**
 * MCP Prompt のメタデータ。手順本文は messages.ts、登録は register.ts。
 */
export const TRANSLATION_PROMPTS: readonly TranslationPromptEntry[] = [
  {
    name: "mdn_translate",
    title: "MDN 日本語翻訳（標準フロー）",
    description:
      "対象 URL から翻訳開始、ガイドライン参照、翻訳、sourceCommit、glossary、レビューまでの標準手順。サーバー内では LLM を実行しない。",
    args: [URL_ARG],
  },
  {
    name: "mdn_trans_start",
    title: "原文のコピー",
    description:
      "Tool mdn_trans_start を呼び、content の原文 index.md を translated-content へコピーする。翻訳や他ファイルの編集はしない。",
    args: [URL_ARG],
  },
  {
    name: "mdn_trans_commit_get",
    title: "sourceCommit の反映",
    description:
      "Tool mdn_trans_commit_get を呼び、l10n.sourceCommit を更新する。本文は再翻訳しない。",
    args: [URL_ARG],
  },
  {
    name: "mdn_trans_replace_glossary",
    title: "glossary 第 2 引数の置換",
    description:
      "Tool mdn_trans_replace_glossary を呼び、{{glossary}} を第 2 引数付きに置換する。",
    args: [JA_FILE_ARG],
  },
  {
    name: "mdn_trans_review",
    title: "翻訳の機械レビューと人手確認",
    description:
      "Tool mdn_trans_review の呼び出し方と、機械では検出しない人手確認項目。対象ファイルは変更しない。",
    args: [JA_FILE_ARG],
  },
];

export function findTranslationPrompt(
  name: string,
): TranslationPromptEntry | undefined {
  return TRANSLATION_PROMPTS.find((p) => p.name === name);
}
