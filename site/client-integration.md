---
title: Client Integration
category: 利用者向け
---

# Client Integration

サーバー側の契約はどのクライアントでも同じです（stdio なら `node dist/index.js` + 環境変数、HTTP なら起動済みの `/mcp`）。設定ファイルの形式だけがクライアント固有です。現行の導入は clone した `dist/index.js` です。

## stdio と Streamable HTTP

通常は **stdio** です。クライアントが `dist/index.js` を起動し、環境変数はクライアント設定の `env` に書きます。チャットのために `npm start` を手動で走らせる必要はありません。

**Streamable HTTP** は、クライアントがプロセスを起動できないときや、同じサーバーへ URL でつなぎたいときに使います。先にサーバーを起動し、クライアントは URL だけを渡します。既定はポート `3050`、パス `/mcp` です。環境変数はクライアント設定ではなく、HTTP サーバーを起動する側に渡します。

```bash
cd mdn-translation-ja-mcp
export MDN_CONTENT_ROOT=/absolute/path/to/content
export MDN_TRANSLATED_CONTENT_ROOT=/absolute/path/to/translated-content
npm run build
npm run start:http
```

HTTP のクライアント設定例:

- Cursor: [examples/cursor/mcp.http.example.json](../examples/cursor/mcp.http.example.json)
- Claude Code: [examples/mcp/claude-code.http.mcp.json](../examples/mcp/claude-code.http.mcp.json)
- VS Code: [examples/mcp/vscode.http.mcp.json](../examples/mcp/vscode.http.mcp.json)

Claude Desktop の custom connector は Anthropic 側から公開 HTTPS へつなぐため、手元の `http://127.0.0.1:3050/mcp` には使えません。Desktop では stdio を使います。

接続例の一覧は [examples/README.md](../examples/README.md) です。

## npm 公開後の npx 起動

`mdn-translation-ja-mcp` は **まだ npm に公開していません**。公開日は未定です。公開されるまで、`npx` では起動できません。公開後の stdio は `command` を `npx`、`args` を `-y` と `mdn-translation-ja-mcp@1.0.0` にします。`content` と `translated-content` の fork と clone は、その場合も必要です。

- Cursor: [Cursor の npx 接続例](../examples/cursor/mcp.npx.example.json)
- Claude Desktop: [Claude Desktop の npx 接続例](../examples/mcp/claude-desktop.npx.mcp.json)
- Claude Code: [Claude Code の npx 接続例](../examples/mcp/claude-code.npx.mcp.json)
- VS Code: [VS Code の npx 接続例](../examples/mcp/vscode.npx.mcp.json)

HTTP は公開後、環境変数を渡して `npx -y -p mdn-translation-ja-mcp@1.0.0 mdn-translation-ja-mcp-http` で起動し、クライアントはこれまでどおり `http://127.0.0.1:3050/mcp` へつなぎます。更新するときは設定の版を上げます。

## 最小（必須）

MCP サーバーを登録するだけです。`.cursor/rules` や `.cursor/skills` は不要です。

環境変数 `MDN_CONTENT_ROOT` と `MDN_TRANSLATED_CONTENT_ROOT` は、絶対パスで両方指定することを推奨します。両方未設定のときは兄弟ディレクトリ解決になり、サーバープロセスの cwd に依存します。片方だけは不可です。解決した `content` には `files/en-us`、`translated-content` には `files/ja` がディレクトリとして必要です。名前だけの空フォルダではエラーになります。

省略時の cwd の目安は次のとおりです。

- Cursor: 開いているワークスペース
- Claude Code / VS Code: プロジェクトのディレクトリ
- Claude Desktop: GUI 起動のため不定
- Streamable HTTP: `npm run start:http` を実行したディレクトリ。環境変数は HTTP サーバーを起動する側に渡す

登録後の最初の翻訳は、Prompt `mdn_translate` に対象の MDN URL を渡します。クライアント別の呼び出し方とチャット入力例は [Translation Workflow](./translation-workflow.md) です。最短手順は [Getting Started](./getting-started.md) の「最初の翻訳」です。

## Cursor（optional）

Cursor で必要なのは接続設定だけです。

- 手動: [examples/cursor/mcp.example.json](../examples/cursor/mcp.example.json) を `translated-content/.cursor/mcp.json` にコピーし、絶対パスを書き換える
- 一括: `npm run setup:translated-content-cursor`（既定は `mcp.json` のみ。薄い Rule は `--with-rules`、workflow Skill は `--with-skills`）

`translated-content/.cursor/` は手元のローカル設定です。翻訳 PR に含めないでください。

薄い Rule や workflow Skill を足すメリット、配布元、既存配置からの移行は [integrations/cursor/README.md](../integrations/cursor/README.md) にあります。基本フローの代替ではありません。`.agents/skills` はガイドライン Resource の正本であり、translated-content へコピーしません。

レビュー指摘をガイドラインへ取り込むときは [Agent Skills](./agent-skills.md) の `harvest-review-findings` を使います。

HTTP でつなぐ場合は、先に `npm run start:http` を起動し、[examples/cursor/mcp.http.example.json](../examples/cursor/mcp.http.example.json) を使います。

## Claude Desktop

stdio でつなぎます。[examples/mcp/claude-desktop.mcp.json](../examples/mcp/claude-desktop.mcp.json) を次のファイルへ書き、絶対パスを実環境に合わせます。

- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

設定後は Claude Desktop を完全に終了してから開き直します。GUI 起動のため cwd は不定なので、`env` の絶対パス指定が必要です。

## Claude Code

stdio: [examples/mcp/claude-code.mcp.json](../examples/mcp/claude-code.mcp.json) をプロジェクトの `.mcp.json` として使います。

HTTP: 先に `npm run start:http` を起動し、[examples/mcp/claude-code.http.mcp.json](../examples/mcp/claude-code.http.mcp.json) を使います。

## VS Code

stdio: [examples/mcp/vscode.mcp.json](../examples/mcp/vscode.mcp.json) を `.vscode/mcp.json` として使います。

HTTP: 先に `npm run start:http` を起動し、[examples/mcp/vscode.http.mcp.json](../examples/mcp/vscode.http.mcp.json) を使います。

## MCP Inspector

`.cursor` は不要です。ビルド後に GUI で Tools / Resources / Prompts を確認できます。

```bash
npm run build
npm run inspect
```

CLI 手順と検証結果は [architecture/client-verification.md](../architecture/client-verification.md) を参照してください。
