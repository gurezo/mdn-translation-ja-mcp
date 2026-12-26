---
title: MCP Prompts
category: 利用者向け
---

# MCP Prompts

クライアント LLM 向けの標準手順です。サーバー内部では LLM を実行しません。

| Prompt | 引数 | 担う手順 |
| --- | --- | --- |
| `mdn_translate` | `url`（必須） | 翻訳開始 → sourceCommit → ガイドライン参照 → 翻訳 → glossary → レビュー |
| `mdn_sync` | `url`（必須） | 既存訳の `l10n.sourceCommit` 同期 |
| `mdn_review` | `jaFile`（必須） | 機械レビュー呼び出しと人手確認項目 |

`url` は `https://developer.mozilla.org/en-US/docs/...` 形式です。`jaFile` は translated-content 内の絶対パス、`files/ja/` からの相対パス、または同じ形式の MDN URL です。

クライアントでの呼び出し方、チャット入力例、入出力の Before/After は [Translation Workflow](./translation-workflow.md) です。セットアップ直後の最短手順は [Getting Started](./getting-started.md) の「最初の翻訳」です。

## 共通の制約

各 Prompt は次を手順本文に含みます。

- 4 Tools は MCP ツールであり、シェルではない
- `mdn_trans_review` は読み取り専用
- レビュー結果だけでは対象ファイルを編集しない。ユーザーが明示的に修正を依頼した場合のみ修正し、修正後に再レビューする
- ガイドライン本文は Resource を読む（Prompt には複製しない）

## `mdn_translate`

新規翻訳の標準フローです。先に `content` / `translated-content` を上流へ同期し、作業ブランチを切ります。そのあとコピー → sourceCommit → Resources 参照 → クライアント LLM が翻訳 → glossary 置換 → 機械レビュー、の順です。呼び出し手順と入出力例は [Translation Workflow](./translation-workflow.md) です。

## `mdn_sync`

既存の日本語訳に、content の最新コミットを `l10n.sourceCommit` へ反映します。同期の前に `content` / `translated-content` を上流へ合わせ、作業ブランチを切ります。ユーザーが依頼しない限り本文の再翻訳はしません。

## `mdn_review`

`mdn_trans_review` を呼び、結果を報告します。機械では検出しない人手確認項目（意訳の自然さ、識別子の非翻訳、カタカナと glossary の揃い、箇条書きの文体混在）も提示します。対象ファイルは変更しません。ユーザーが明示しない限り編集しません。ユーザーが「指摘箇所を直して」等と明示したら指摘に沿って修正し、同じ `jaFile` で `mdn_trans_review` を再実行して人手確認します。依頼のチャット例は [Translation Workflow](./translation-workflow.md) の「レビューのみ」です。
