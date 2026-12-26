## 概要

このリポジトリは、MDN 日本語翻訳を支援する **MCP サーバー**です。  
MCP クライアント（Cursor / Claude / VS Code など）からサーバーを登録するだけで、翻訳の開始・同期・レビューとガイドライン参照ができます。Cursor Rules / Skills は必須ではありません。

MDN の本文はリポジトリに含めません。手元では
[mdn/content](https://github.com/mdn/content) および
[mdn/translated-content](https://github.com/mdn/translated-content) を GitHub 上で **fork** し、その fork を **clone** して参照する想定です。

利用者向けの詳細は [https://gurezo.net/mdn-translation-ja-mcp/](https://gurezo.net/mdn-translation-ja-mcp/) の次のページです。

- [Architecture](https://gurezo.net/mdn-translation-ja-mcp/documents/Architecture.html)
- [Getting Started](https://gurezo.net/mdn-translation-ja-mcp/documents/Getting_Started.html)
- [MCP Tools](https://gurezo.net/mdn-translation-ja-mcp/documents/MCP_Tools.html)
- [MCP Resources](https://gurezo.net/mdn-translation-ja-mcp/documents/MCP_Resources.html)
- [MCP Prompts](https://gurezo.net/mdn-translation-ja-mcp/documents/MCP_Prompts.html)
- [Translation Workflow](https://gurezo.net/mdn-translation-ja-mcp/documents/Translation_Workflow.html)
- [Client Integration](https://gurezo.net/mdn-translation-ja-mcp/documents/Client_Integration.html)
- [Agent Skills](https://gurezo.net/mdn-translation-ja-mcp/documents/Agent_Skills.html)

公開先はこの URL だけです。移行前の [https://gurezo.github.io/mdn-translation-ja-mcp/](https://gurezo.github.io/mdn-translation-ja-mcp/) は非公開です。リダイレクトは無く、再公開しません。

## 目的

- 翻訳開始（原文コピー）の自動化。
- 原文との同期（sourceCommit）の管理。
- glossary マクロの補助。
- ガイドラインに基づくレビュー。

## アーキテクチャ

```text
MCP Client（Cursor / Claude / VS Code / other）
    │  stdio または Streamable HTTP
    ▼
mdn-translation-ja-mcp
├─ Tools
├─ Resources
├─ Prompts
└─ content + translated-content

integrations/cursor/   … optional UX
```

設計の詳細は [MCP-native Architecture](architecture/mcp-native.md) を参照してください。

## 最小セットアップ

### 前提リポジトリ（fork → clone）

同じ親ディレクトリに次を並べます（ディレクトリ名は任意ですが、この名前だと後述の兄弟ディレクトリ解決と一致します）。

```text
.
├── content
├── translated-content
└── mdn-translation-ja-mcp
```

```bash
mkdir -p mdn-work && cd mdn-work
git clone https://github.com/<あなたのGitHubユーザー名>/content.git
git clone https://github.com/<あなたのGitHubユーザー名>/translated-content.git
git clone https://github.com/gurezo/mdn-translation-ja-mcp.git
```

`<あなたのGitHubユーザー名>` は fork 先のアカウント名に読み替えてください。上流は [mdn/content](https://github.com/mdn/content) / [mdn/translated-content](https://github.com/mdn/translated-content) です。

### ランタイム

- [Node.js](https://nodejs.org/) 24 以上（LTS 推奨）
- MCP クライアント（stdio または Streamable HTTP）。HTTP 必須ではありません。Cursor Rules / Skills は任意です。

### サーバーのビルド

```bash
cd mdn-translation-ja-mcp
npm install
npm run build
npm run doctor
```

`dist/index.js`（stdio）と `dist/http.js`（Streamable HTTP）が生成されます。チャットのエージェントのために **`npm start` を手動で走らせる必要はありません**。クライアントが MCP 設定経由でサーバーを起動します。`npm start` / `npm run start:http` は単体確認用です。

`npm run doctor` は Node.js のバージョン、`dist/` の有無、`content` / `translated-content` と `files/en-us` / `files/ja`、`content` が git リポジトリかを一括で確認します。問題があるときは原因と次の操作を日本語で表示します。ビルド前でも実行できます。

### サーバー登録

どのクライアントでも次を渡します。パスは **絶対パス** に置き換えてください。環境変数は省略せず、絶対パスで指定することを推奨します。

- `command`: `node`
- `args`: `/absolute/path/to/mdn-translation-ja-mcp/dist/index.js`
- `env.MDN_CONTENT_ROOT`: content のルート（絶対パス）
- `env.MDN_TRANSLATED_CONTENT_ROOT`: translated-content のルート（絶対パス）

設定ファイルの例は [Examples](examples/README.md) です。

- MCP 共通: [MCP 共通の接続例](examples/mcp/README.md)（Claude Desktop / Claude Code / VS Code / Inspector）
- Cursor: [Cursor の接続例](examples/cursor/mcp.example.json)

クライアント別の置き場は [Client Integration](https://gurezo.net/mdn-translation-ja-mcp/documents/Client_Integration.html) を参照してください。

現行の導入手順は、上記の clone とビルドです。更新するときは `git pull` のあと `npm install` と `npm run build` をやり直します。使っている版は、clone したコミットで特定します。

### npm 公開後の npx 起動

`mdn-translation-ja-mcp` は **まだ npm に公開していません**。公開日は未定です。公開されるまで、`npx` では起動できません。それまでは clone とビルドを使ってください。

公開後は、`mdn-translation-ja-mcp` を clone せずに起動できます。`content` と `translated-content` の fork と clone は、その場合も必要です。stdio の登録例:

- `command`: `npx`
- `args`: `-y`, `mdn-translation-ja-mcp@1.0.0`
- `env.MDN_CONTENT_ROOT` / `env.MDN_TRANSLATED_CONTENT_ROOT`: 絶対パス

再現性のため版を固定します。`@latest` は追従用です。更新するときは設定の版を上げます。公開後の設定例:

- Cursor: [Cursor の npx 接続例](examples/cursor/mcp.npx.example.json)
- Claude Desktop: [Claude Desktop の npx 接続例](examples/mcp/claude-desktop.npx.mcp.json)
- Claude Code: [Claude Code の npx 接続例](examples/mcp/claude-code.npx.mcp.json)
- VS Code: [VS Code の npx 接続例](examples/mcp/vscode.npx.mcp.json)

HTTP は公開後、環境変数を渡して `npx -y -p mdn-translation-ja-mcp@1.0.0 mdn-translation-ja-mcp-http` で起動します。診断は `npx -y -p mdn-translation-ja-mcp@1.0.0 mdn-translation-ja-mcp-doctor` です。公開前の診断は `npm run doctor` です。

### `content` / `translated-content` のパス解決

1. **環境変数（推奨）** — `MDN_CONTENT_ROOT` と `MDN_TRANSLATED_CONTENT_ROOT` を**両方**、絶対パスで指定すると、そのパスを使います。片方だけは不可です。
2. **兄弟ディレクトリ** — どちらも未設定のとき、プロセスのカレントディレクトリ（cwd）のひとつ上を親とみなし、そこにある `content` と `translated-content` を参照します。cwd はクライアントがサーバーを起動したときの作業ディレクトリです。

省略時の cwd の目安:

- Cursor: 開いているワークスペース
- Claude Code / VS Code: プロジェクトのディレクトリ
- Claude Desktop: GUI 起動のため不定。環境変数の絶対パス指定が必要です
- Streamable HTTP: `npm run start:http` を実行したディレクトリ。環境変数はクライアント設定ではなく、HTTP サーバーを起動する側に渡します

解決した `content` 相当のルートには `files/en-us` が、`translated-content` 相当のルートには `files/ja` がディレクトリとして存在する必要があります。名前だけの空フォルダではエラーになります。

## MCP Tools

**先頭に `/` は付きません**（登録名は `mdn_trans_start` のようなスネークケースです）。シェルコマンドではありません。

| MCP ツール名 | 主な引数 | 用途 |
| --- | --- | --- |
| `mdn_trans_start` | `url` | `content` の原文 `index.md` を `translated-content` の対応パスへコピーするだけ（翻訳・`_redirects.txt`・他ファイルの修正はしない） |
| `mdn_trans_commit_get` | `url` | content の git 履歴からコミットハッシュを取得し、`l10n.sourceCommit` を翻訳ファイルに反映する |
| `mdn_trans_replace_glossary` | `jaFile` | 1 引数 `{{glossary}}` を第 2 引数付きに置換する |
| `mdn_trans_review` | `jaFile` | ガイドライン機械レビュー（`mdn://data/review-rules` と同じ JSON）。**読み取りのみ** |

`url` は `https://developer.mozilla.org/en-US/docs/...` 形式です。URL 側の `/docs/` はファイルパスに現れません。

`jaFile` は translated-content 内の絶対パス、`files/ja/` からの相対パス、または `https://developer.mozilla.org/en-US/docs/...` 形式の URL です。MCP はエディタの「開いているファイル」を知りません。

詳細は [MCP Tools](https://gurezo.net/mdn-translation-ja-mcp/documents/MCP_Tools.html) です。

## MCP Resources

人手翻訳ではガイドラインを Resource から読んでください。`.agents/skills` のコピーは不要です。

| URI | 内容 |
| --- | --- |
| `mdn://guidelines/editorial` | 表記ガイドライン |
| `mdn://guidelines/l10n` | L10N ガイドライン |
| `mdn://guidelines/japanese-style` | 文体ルール |
| `mdn://glossary` | 用語抜粋と Wiki 参照手順 |
| `mdn://data/glossary-terms` | 機械用 glossary（`mdn_trans_replace_glossary` と同一） |
| `mdn://data/review-rules` | 機械チェックルール（`mdn_trans_review` と同一） |
| `mdn://data/prohibited-expressions` | 禁止・注意表現 |

詳細は [MCP Resources](https://gurezo.net/mdn-translation-ja-mcp/documents/MCP_Resources.html) です。

## MCP Prompts

標準手順は Prompt です。サーバー内では LLM を実行しません。

| Prompt | 引数 | 用途 |
| --- | --- | --- |
| `mdn_translate` | `url` | 翻訳開始からレビューまでの標準フロー |
| `mdn_sync` | `url` | 既存訳の `l10n.sourceCommit` 同期 |
| `mdn_review` | `jaFile` | 機械レビューと人手確認項目 |

`mdn_review` の `jaFile` も、Tools と同じくパスまたは MDN URL を受け付けます。

詳細は [MCP Prompts](https://gurezo.net/mdn-translation-ja-mcp/documents/MCP_Prompts.html) です。

## 翻訳フロー

翻訳の前に、fork した `content` と `translated-content` を上流へ同期し、`translated-content` で作業ブランチを切ります。`mdn_trans_commit_get` はローカルの `content` の git 履歴を読むため、同期を忘れると古い原文や古い `sourceCommit` が入ります。手順は [Translation Workflow](https://gurezo.net/mdn-translation-ja-mcp/documents/Translation_Workflow.html) です。

一例として、Prompt **`mdn_translate`** は次の順で Tools / Resources を使います。

1. **`mdn_trans_start`** — `ja` の `index.md` を用意する
2. **`mdn_trans_commit_get`** — `l10n.sourceCommit` を書き込む
3. **Resources** — ガイドラインを読む
4. **クライアント LLM** — 本文を翻訳する
5. **`mdn_trans_replace_glossary`** — `{{glossary}}` 第 2 引数を補完する
6. **`mdn_trans_review`** — 機械チェックする（対象ファイルは変更しない）

レビュー結果だけを理由に対象ファイルは編集しません。ユーザーが明示的に修正を依頼した場合のみ指摘に沿って直し、同じ `jaFile` で再レビューして人手確認します。

既存訳の同期は `mdn_sync`、レビューだけなら `mdn_review` です。手順の全体は [Translation Workflow](https://gurezo.net/mdn-translation-ja-mcp/documents/Translation_Workflow.html) です。

## Cursor integration（optional）

Cursor で必要なのは MCP 接続設定だけです。Rules / Skills は任意です。

- 手動: [Cursor の接続例](examples/cursor/mcp.example.json) を `translated-content/.cursor/mcp.json` にコピーし、絶対パスを書き換える
- 一括: `npm run setup:translated-content-cursor`（既定は `mcp.json` のみ。薄い Rule は `--with-rules`）

```bash
cd mdn-translation-ja-mcp
npm run build
npm run setup:translated-content-cursor
```

`translated-content/.cursor/` は手元のローカル設定です。翻訳 PR に含めないでください。

入れると便利な点（エージェントがツール名をシェルと誤認しにくくなる等）は [Cursor optional integration](integrations/cursor/README.md) にまとめています。

## 他 MCP クライアント

Cursor 以外では [MCP 共通の接続例](examples/mcp/README.md) の JSON を使います。Claude Desktop は [claude-desktop.mcp.json](examples/mcp/claude-desktop.mcp.json) を `claude_desktop_config.json` に置きます。通常は stdio です。HTTP でつなぐ場合は環境変数を渡して `npm run start:http` を起動し、クライアントは `http://127.0.0.1:3050/mcp` を指定します。使い分けは [Client Integration](https://gurezo.net/mdn-translation-ja-mcp/documents/Client_Integration.html) です。MCP Inspector なら `.cursor` は不要です。

```bash
npm run build
npm run inspect
```

検証結果は [Client Verification](architecture/client-verification.md) を参照してください。

## ツールの応答

本サーバーは **stdio**（`npm start` → `dist/index.js`）または **Streamable HTTP**（`npm run start:http` → `dist/http.js`）で起動します。各ツールの結果は MCP の **`text` コンテンツ**として返ります。想定外のエラーはクライアント側でツール呼び出しエラーとして扱われることがあります。

## API ドキュメント（TypeDoc）

TypeScript API リファレンスと上記の利用者向けページを TypeDoc で生成します（出力先は `docs/`）。公開先は [https://gurezo.net/mdn-translation-ja-mcp/](https://gurezo.net/mdn-translation-ja-mcp/) だけです。

```bash
# 生成済みドキュメントの削除
npm run docs:clean

# ドキュメント生成（docs/ を再生成）
npm run docs:build

# 必須ファイルの確認
npm run docs:verify

# docs:publish は docs:build と同じ（ローカルで docs/ を更新する。リモートへは送らない）
npm run docs:publish
```

公開の主体は [gurezo/portal](https://github.com/gurezo/portal) です。このリポジトリから Firebase Hosting へはデプロイしません。

ドキュメントを更新するときは、portal の `scripts/mdn-translation-ja-mcp.sha` を 40 文字のコミット SHA に差し替え、portal の `main` へマージします。ブランチ名は書きません。生成と配置の詳細は [ドキュメント供給](architecture/docs-supply.md) と portal の README です。

本番で問題が起きたときの戻しは、Firebase コンソールの Hosting でサイト `gurezo-portal` を開き、Release history から以前のリリースへ戻します。`hosting:clone` は、プレビューチャネルの現行リリースを live へコピーする用途です。過去リリースの選択には使いません。戻しは Angular サイトと、取り込んでいる静的ドキュメント一式を含むサイト全体の差し替えです。

検証結果と、旧 GitHub Pages を再公開しない方針は [移行検証](architecture/docs-migration-validation.md) です。

## トラブルシュート

| 症状 | 確認すること |
| --- | --- |
| HTTP で MCP に接続できない | **`npm run start:http` が起動しているか**。クライアントの `url`（ホスト・ポート・パス `/mcp`）が一致しているか。 |
| MCP が起動しない / `Cannot find module` | `npm run build` 済みか。stdio のときは `args` のパスが **`dist/index.js` の絶対パス**か。 |
| `npx mdn-translation-ja-mcp` が失敗する | パッケージはまだ npm に公開していない。公開までは clone してビルドした `dist/index.js` を使う。 |
| `dist/index.js` が無い | リポジトリルートで `npm install` と `npm run build`。 |
| ワークスペースが解決できない | `MDN_CONTENT_ROOT` と `MDN_TRANSLATED_CONTENT_ROOT` は **両方**セットするか、**両方**未設定にする。 |
| `content` / `translated-content` が見つからない | 環境変数を絶対パスで指定しているか。省略している場合は、サーバープロセスの cwd の親に両方があるか。`files/en-us` / `files/ja` があるかも見る。`npm run doctor` で一括確認できる。 |
| 名前だけの空フォルダでエラーになる | `content` には `files/en-us`、`translated-content` には `files/ja` がディレクトリとして必要。fork したリポジトリを clone し直す。 |
| `mdn_trans_commit_get` が git 関連で失敗する | `content` が **fork した [mdn/content](https://github.com/mdn/content) を clone** したリポジトリか、対象ファイルが追跡されているか。 |
| Node のバージョンエラー | `package.json` の `engines` は `node >= 24`。`npm run doctor` でも確認できる。 |
| `mdn_trans_review` がシェルで見つからない | **MCP ツールとして呼ぶ**（`npm start` では解決しない）。クライアントにサーバーが接続済みか。フォールバック: `npm run mdn:trans:review -- --jaFile=files/ja/.../index.md` |

## ライセンスと第三者表記

- 本リポジトリのソースコード: [MIT License](LICENSE)。
- MDN 本文・翻訳データ・外部サイトの扱い: [第三者表記](THIRD_PARTY.md)。

## 注意

- MDN コンテンツは含まれません。
- `content` / `translated-content` は上流を fork したうえで、別途 clone が必要です。
- MDN のライセンスに従って利用してください。
