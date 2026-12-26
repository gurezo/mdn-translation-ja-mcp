---
title: Getting Started
category: 利用者向け
---

# Getting Started

最小構成は **MCP サーバーをクライアントに登録する** ことです。Cursor Rules / Skills のコピーは不要です。

## 前提

同じ親ディレクトリに次を並べます（ディレクトリ名は任意ですが、この名前だと兄弟ディレクトリ解決と一致します）。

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

上流は [mdn/content](https://github.com/mdn/content) と [mdn/translated-content](https://github.com/mdn/translated-content) です。自分のアカウントへ fork してから clone してください。

ランタイムは [Node.js](https://nodejs.org/) 24 以上（LTS 推奨）です。MCP クライアントは stdio または Streamable HTTP に対応していればどれでも構いません。

## サーバーのビルド

```bash
cd mdn-translation-ja-mcp
npm install
npm run build
npm run doctor
```

`dist/index.js`（stdio）と `dist/http.js`（Streamable HTTP）が生成されます。チャットのエージェントのために `npm start` を手動で走らせる必要はありません。クライアントが MCP 設定経由で起動します。`npm start` / `npm run start:http` は単体確認用です。

`npm run doctor` は Node.js のバージョン、ビルド成果物、`content` / `translated-content` の配置、`content` が git リポジトリかを確認します。問題があるときは原因と次の操作を日本語で表示します。ビルド前でも実行できます。解決した `content` には `files/en-us`、`translated-content` には `files/ja` がディレクトリとして必要です。名前だけの空フォルダではエラーになります。

## サーバー登録

どのクライアントでも次を渡します。パスは絶対パスに置き換えてください。環境変数は省略せず、絶対パスで指定することを推奨します。

- `command`: `node`
- `args`: `/absolute/path/to/mdn-translation-ja-mcp/dist/index.js`
- `env.MDN_CONTENT_ROOT`: content のルート（絶対パス）
- `env.MDN_TRANSLATED_CONTENT_ROOT`: translated-content のルート（絶対パス）

環境変数を両方とも省略すると、サーバーはプロセスの cwd の親にある `content` / `translated-content` を探します。cwd はクライアントごとに異なります。Cursor は開いているワークスペース、Claude Code と VS Code はプロジェクト、Claude Desktop は GUI 起動のため不定、Streamable HTTP は `npm run start:http` を実行したディレクトリです。HTTP では環境変数をクライアント設定ではなく、HTTP サーバーを起動する側に渡します。

通常は stdio です。クライアントが `dist/index.js` を起動します。HTTP を使う場合は、環境変数を渡して `npm run start:http` を起動し、クライアントは `http://127.0.0.1:3050/mcp` へつなぎます。使い分けは [Client Integration](./client-integration.md) です。

設定ファイルの例:

- [examples/mcp/claude-desktop.mcp.json](../examples/mcp/claude-desktop.mcp.json)
- [examples/mcp/claude-code.mcp.json](../examples/mcp/claude-code.mcp.json)
- [examples/mcp/vscode.mcp.json](../examples/mcp/vscode.mcp.json)
- [examples/cursor/mcp.example.json](../examples/cursor/mcp.example.json)

クライアント固有の置き場と Inspector の手順は [Client Integration](./client-integration.md) を参照してください。レビュー指摘の収集は [Agent Skills](./agent-skills.md) です。

現行の導入手順は、上記の clone とビルドです。更新するときは `git pull` のあと `npm install` と `npm run build` をやり直します。使っている版は、clone したコミットで特定します。

## npm 公開後の npx 起動

`mdn-translation-ja-mcp` は **まだ npm に公開していません**。公開日は未定です。公開されるまで、`npx` では起動できません。それまでは clone とビルドを使ってください。

公開後は、`mdn-translation-ja-mcp` を clone せずに起動できます。`content` と `translated-content` の fork と clone は、その場合も必要です。

```json
{
  "mcpServers": {
    "mdn-translation-ja": {
      "command": "npx",
      "args": ["-y", "mdn-translation-ja-mcp@1.0.0"],
      "env": {
        "MDN_CONTENT_ROOT": "/absolute/path/to/content",
        "MDN_TRANSLATED_CONTENT_ROOT": "/absolute/path/to/translated-content"
      }
    }
  }
}
```

再現性のため版を固定します。`@latest` は追従用です。更新するときは設定の版を上げます。HTTP は公開後、環境変数を渡して `npx -y -p mdn-translation-ja-mcp@1.0.0 mdn-translation-ja-mcp-http` で起動します。診断は `npx -y -p mdn-translation-ja-mcp@1.0.0 mdn-translation-ja-mcp-doctor` です。公開前の診断は `npm run doctor` です。

公開後の設定例:

- [Cursor の npx 接続例](../examples/cursor/mcp.npx.example.json)
- [Claude Desktop の npx 接続例](../examples/mcp/claude-desktop.npx.mcp.json)
- [Claude Code の npx 接続例](../examples/mcp/claude-code.npx.mcp.json)
- [VS Code の npx 接続例](../examples/mcp/vscode.npx.mcp.json)

## 最初の翻訳

登録後、Prompt **`mdn_translate`** に対象の MDN URL を渡すのが標準手順です。個別に Tool を呼んでも同じです。詳細は [Translation Workflow](./translation-workflow.md) です。

翻訳の前に、fork した `content` と `translated-content` を上流へ同期し、`translated-content` で作業ブランチを切ります。手順は [Translation Workflow](./translation-workflow.md) の「翻訳前の上流同期とブランチ」です。同期を忘れると、古い原文や古い `sourceCommit` が入ります。

翻訳作業では **`translated-content` をワークスペースとして開きます**。サーバー名は接続例どおり `mdn-translation-ja` です。

対象 URL の例:

```text
https://developer.mozilla.org/en-US/docs/Glossary/HTML
```

### クライアントでの呼び出し

どのクライアントでも、次のチャット入力で翻訳を始められます。

```text
Prompt mdn_translate を使って、次のページを日本語に翻訳してください。
url: https://developer.mozilla.org/en-US/docs/Glossary/HTML
```

スラッシュコマンドが使える場合は、次でも同じ Prompt を呼べます。

- **Cursor**: チャットで `/` を入力し、`mdn_translate` を選ぶ。引数 `url` に上記 URL を渡す。メニューに出ない場合は、上のチャット入力を使う
- **Claude Desktop**: 接続後、上のチャット入力を使う
- **Claude Code**: `/` メニューの `/mdn-translation-ja:mdn_translate (MCP)`、または `/mcp__mdn-translation-ja__mdn_translate` のあとに URL を渡す
- **VS Code**: Local 系では `/mdn-translation-ja.mdn_translate`（資料によっては `/mcp.mdn-translation-ja.mdn_translate`）。現行の Copilot セッションでは MCP Prompt のスラッシュ呼び出しが出ない場合があるため、上のチャット入力を標準手順とする

クライアント別の詳細は [Translation Workflow](./translation-workflow.md) です。

### 成功時の結果

成功すると、`translated-content` に次のファイルが用意され、本文が日本語になります。

```text
files/ja/glossary/html/index.md
```

導入文の Before/After の例です。出典は [MDN の Glossary/HTML](https://developer.mozilla.org/en-US/docs/Glossary/HTML) です。

Before（英語原文）:

```markdown
**HTML** (HyperText Markup Language) is a descriptive language that specifies webpage structure.
```

After（日本語訳）:

```markdown
**HTML** (HyperText Markup Language) は、ウェブページの構造を指定する記述言語です。
```

導入や接続で止まったときは [Troubleshooting](./troubleshooting.md) を見てください。
