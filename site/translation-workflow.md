---
title: Translation Workflow
category: 利用者向け
---

# Translation Workflow

標準手順は MCP Prompt です。個別に Tool を呼んでも同じ結果になります。

```text
mdn_translate（Prompt）
  ├─ mdn_trans_start
  ├─ mdn_trans_commit_get
  ├─ Resources（ガイドライン）
  ├─ クライアント LLM が翻訳
  ├─ mdn_trans_replace_glossary
  └─ mdn_trans_review
```

## 翻訳前の上流同期とブランチ

`mdn_trans_start` はローカルの `content` から原文をコピーします。`mdn_trans_commit_get` はローカルの `content` で `git log` を読み、対象原文の最新コミットを `l10n.sourceCommit` に書きます。翻訳の前に fork を上流へ合わせないと、古い原文や古い `sourceCommit` が入ります。

`origin` は自分の fork、`upstream` は MDN 本体です。`upstream` が無いときは先に追加します。

```bash
# content
cd content
git remote add upstream https://github.com/mdn/content.git   # 未設定のときだけ
git fetch upstream
git checkout main
git merge --ff-only upstream/main
git push origin main

# translated-content
cd ../translated-content
git remote add upstream https://github.com/mdn/translated-content.git   # 未設定のときだけ
git fetch upstream
git checkout main
git merge --ff-only upstream/main
git push origin main
```

同期した `translated-content` の `main` から作業ブランチを切り、そのブランチ上で翻訳します。

```bash
cd translated-content
git checkout main
git checkout -b ja/glossary-html
```

ブランチ名は対象ページが分かる名前にします。翻訳の Pull Request は、この作業ブランチから自分の fork へ出します。

## クライアントでの Prompt 呼び出し

翻訳作業では `translated-content` をワークスペースとして開きます。接続例のサーバー名は `mdn-translation-ja` です。セットアップ直後の最短手順は [Getting Started](./getting-started.md) の「最初の翻訳」です。

スラッシュコマンドの書式はクライアントごとに異なります。メニューに Prompt が出ない場合は、次のチャット入力を使います。

```text
Prompt mdn_translate を使って、次のページを日本語に翻訳してください。
url: https://developer.mozilla.org/en-US/docs/Glossary/HTML
```

### Cursor

1. `translated-content` を開き、MCP サーバー `mdn-translation-ja` が有効であることを確認する
2. チャットで `/` を入力し、`mdn_translate` を選ぶ
3. 引数 `url` に `https://developer.mozilla.org/en-US/docs/Glossary/HTML` を渡す
4. `/` メニューに Prompt が出ない場合は、上のチャット入力を使う

### Claude Desktop

1. `claude_desktop_config.json` でサーバー `mdn-translation-ja` が接続されていることを確認する
2. 上のチャット入力を使う

### Claude Code

1. プロジェクトの `.mcp.json` でサーバー `mdn-translation-ja` が接続されていることを確認する
2. `/` を入力し、`/mdn-translation-ja:mdn_translate (MCP)` を選ぶ
3. 同じ Prompt は `/mcp__mdn-translation-ja__mdn_translate` のあとに URL を渡しても呼べる

```text
/mcp__mdn-translation-ja__mdn_translate https://developer.mozilla.org/en-US/docs/Glossary/HTML
```

### VS Code

1. `.vscode/mcp.json` でサーバー `mdn-translation-ja` が起動していることを確認する
2. Local 系のチャットでは `/mdn-translation-ja.mdn_translate` を使う。資料によっては `/mcp.mdn-translation-ja.mdn_translate` と表示される
3. 現行の Copilot セッションでは、MCP Prompt のスラッシュ呼び出しが出ない場合がある。そのときは上のチャット入力を標準手順とする

## 入出力の例

対象 URL `https://developer.mozilla.org/en-US/docs/Glossary/HTML` では、次の対応になります。

- 原文: `content` の `files/en-us/glossary/html/index.md`
- 翻訳先: `translated-content` の `files/ja/glossary/html/index.md`

導入文の Before/After です。出典は [MDN の Glossary/HTML](https://developer.mozilla.org/en-US/docs/Glossary/HTML) です。

Before（英語原文）:

```markdown
**HTML** (HyperText Markup Language) is a descriptive language that specifies webpage structure.
```

After（日本語訳）:

```markdown
**HTML** (HyperText Markup Language) は、ウェブページの構造を指定する記述言語です。
```

翻訳後は `mdn_trans_review` の結果と人手確認項目を確認します。レビュー結果だけを理由に、対象ファイルは編集しません。指摘を直すときは、ユーザーが明示してから修正し、同じ `jaFile` で再レビューします。

## 新規翻訳（`mdn_translate`）

1. `content` と `translated-content` を上流へ同期し、`translated-content` で作業ブランチを切る
2. 対象 URL を確認する（`https://developer.mozilla.org/en-US/docs/...`）
3. `mdn_trans_start` で原文 `index.md` を `translated-content` へコピーする（翻訳はしない）
4. `mdn_trans_commit_get` で `l10n.sourceCommit` を反映する
5. Resources（`mdn://guidelines/editorial` / `l10n` / `japanese-style`、`mdn://glossary`）を読む
6. クライアント LLM が翻訳する。です・ます調。コードブロックと識別子は翻訳しない。Markdown 構造は維持する
7. `mdn_trans_replace_glossary` で `{{glossary}}` 第 2 引数を補完する（`jaFile` には対象 URL を渡してよい）
8. `mdn_trans_review` で機械チェックする（読み取り専用。結果を理由に当該ファイルを編集しない。`jaFile` には同じ URL を渡してよい）
9. 人手確認項目を提示する
10. ユーザーが明示的に修正を依頼した場合のみ、指摘に沿って修正し、同じ `jaFile` で `mdn_trans_review` を再実行して人手確認する

## 既存訳の同期（`mdn_sync`）

1. `content` と `translated-content` を上流へ同期し、`translated-content` で作業ブランチを切る
2. 対象 URL と対応する `files/ja/.../index.md` があることを確認する
3. `mdn_trans_commit_get` で `l10n.sourceCommit` を更新する
4. ユーザーがレビューも依頼した場合のみ `mdn_review` または `mdn_trans_review` を使う

## レビューのみ（`mdn_review`）

1. `mdn_trans_review` を `jaFile` 付きで呼ぶ（パスまたは MDN URL）
2. 返却テキストを報告する
3. ユーザーが明示しない限り対象ファイルは編集しない
4. ユーザーが「指摘箇所を直して」等と明示したら、指摘に沿って修正する
5. 修正後、同じ `jaFile` で `mdn_trans_review` を再実行して結果を報告する
6. 人手確認項目を提示する

修正を頼むチャット例:

```text
レビュー指摘を確認しました。指摘箇所を修正してください。
修正後、mdn_trans_review で再確認してください。
jaFile: files/ja/glossary/html/index.md
```

## パスの対応

URL `/en-US/docs/<Category>/<Slug...>` は `files/ja/<category>/<slug...>/index.md` に対応します。URL 側の `docs/` はファイルパスに現れません。`mdn_trans_replace_glossary` / `mdn_trans_review` / Prompt `mdn_review` の `jaFile` にも、この URL を渡せます。
