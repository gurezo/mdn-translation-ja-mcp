---
title: MCP Prompts
---

# MCP Prompts

クライアント LLM 向けの標準手順です。サーバー内部では LLM を実行しません。

| Prompt | 引数 | 担う手順 |
| --- | --- | --- |
| `mdn_translate` | `url`（必須） | 翻訳開始 → ガイドライン参照 → 翻訳 → sourceCommit → glossary → レビュー |
| `mdn_trans_start` | `url`（必須） | 原文 `index.md` のコピーのみ。翻訳や他ファイルの編集はしない |
| `mdn_trans_commit_get` | `url`（必須） | 既存訳の `l10n.sourceCommit` 同期。本文は再翻訳しない |
| `mdn_trans_replace_glossary` | `jaFile`（必須） | `{{glossary}}` 第 2 引数の置換 |
| `mdn_trans_review` | `jaFile`（必須） | 機械レビューの報告と人手確認項目。対象ファイルは変更しない |

`url` は `https://developer.mozilla.org/en-US/docs/...` 形式です。`jaFile` は translated-content 内の絶対パス、または `files/ja/` からの相対パスです。

## 共通の制約

- 各 Prompt は、対応する Tool をシェルや npm ではなく MCP ツールとして呼ぶ
- ガイドライン本文の Resource 一覧は `mdn_translate` だけが持つ。単機能 Prompt には複製しない
- `mdn_trans_review` は読み取り専用。人手確認 5 点の正本もこの Prompt にある

## `mdn_translate`

新規翻訳の標準フローです。コピー → sourceCommit → Resources 参照 → クライアント LLM が翻訳 → glossary 置換 → 機械レビュー、の順です。人手確認 5 点の正本は Prompt `mdn_trans_review` です。詳細は [Translation Workflow](./translation-workflow.md) です。

## `mdn_trans_start`

Tool `mdn_trans_start` を MCP ツールとして呼び、原文 `index.md` をコピーします。翻訳や他ファイルの編集はしません。

## `mdn_trans_commit_get`

Tool `mdn_trans_commit_get` を呼び、content の最新コミットを `l10n.sourceCommit` へ反映します。ユーザーが依頼しない限り本文の再翻訳はしません。Tool はフロントマターの更新だけを行います。

## `mdn_trans_replace_glossary`

Tool `mdn_trans_replace_glossary` を `jaFile` 付きで呼び、`{{glossary}}` を第 2 引数付きに置換します。

## `mdn_trans_review`

Tool `mdn_trans_review` を呼び、結果を報告します。機械では検出しない人手確認項目（意訳の自然さ、識別子の非翻訳、カタカナと glossary の揃い、箇条書きの文体混在、findings は報告のみ）も提示します。対象ファイルは変更しません。
