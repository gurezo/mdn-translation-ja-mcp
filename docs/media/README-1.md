# MCP 共通の接続例

Cursor 以外の MCP クライアント向けです。`.cursor` は不要です。

サーバー契約は共通です。

- 起動（stdio）: `node /absolute/path/to/mdn-translation-ja-mcp/dist/index.js`（先に `npm run build`）
- 起動（HTTP）: 環境変数を渡して `npm run start:http`。クライアントは `http://127.0.0.1:3050/mcp` へつなぐ
- 環境変数: `MDN_CONTENT_ROOT` と `MDN_TRANSLATED_CONTENT_ROOT` を絶対パスで両方指定する（推奨）。両方未設定のときは兄弟ディレクトリ解決になり、サーバープロセスの cwd に依存する。HTTP ではクライアント設定ではなく、サーバー起動側に渡す
- npm 公開後の stdio: `npx -y mdn-translation-ja-mcp@1.0.0`。HTTP: `npx -y -p mdn-translation-ja-mcp@1.0.0 mdn-translation-ja-mcp-http`。パッケージはまだ npm に公開しておらず、公開日は未定です

通常は stdio です。HTTP はクライアントがプロセスを起動できないときや、URL でつなぎたいときに使います。

| ファイル | クライアント | 置き場 |
| --- | --- | --- |
| [claude-desktop.mcp.json](./claude-desktop.mcp.json) | Claude Desktop（stdio） | macOS は `~/Library/Application Support/Claude/claude_desktop_config.json`、Windows は `%APPDATA%\Claude\claude_desktop_config.json` |
| [claude-code.mcp.json](./claude-code.mcp.json) | Claude Code（stdio） | プロジェクトの `.mcp.json` |
| [claude-code.http.mcp.json](./claude-code.http.mcp.json) | Claude Code（HTTP） | プロジェクトの `.mcp.json` |
| [vscode.mcp.json](./vscode.mcp.json) | VS Code（stdio） | `.vscode/mcp.json` |
| [vscode.http.mcp.json](./vscode.http.mcp.json) | VS Code（HTTP） | `.vscode/mcp.json` |
| [claude-desktop.npx.mcp.json](./claude-desktop.npx.mcp.json) | Claude Desktop（stdio、npm 公開後） | macOS は `~/Library/Application Support/Claude/claude_desktop_config.json`、Windows は `%APPDATA%\Claude\claude_desktop_config.json` |
| [claude-code.npx.mcp.json](./claude-code.npx.mcp.json) | Claude Code（stdio、npm 公開後） | プロジェクトの `.mcp.json` |
| [vscode.npx.mcp.json](./vscode.npx.mcp.json) | VS Code（stdio、npm 公開後） | `.vscode/mcp.json` |

絶対パスのプレースホルダを実環境のパスに置き換えてください。Claude Desktop の custom connector は手元の localhost HTTP には使えないため、Desktop では stdio を使います。

## MCP Inspector

設定ファイルは使いません。ビルド後に次で GUI を開けます。

```bash
npm run build
npm run inspect
```

CLI 手順と検証結果は [architecture/client-verification.md](../../architecture/client-verification.md) を参照してください。
