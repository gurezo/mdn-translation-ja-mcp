# Examples

MCP サーバーの接続設定例です。クライアント固有の形式だけが異なります。現行のサーバー契約は `node dist/index.js` と `MDN_CONTENT_ROOT` / `MDN_TRANSLATED_CONTENT_ROOT` です。

`*.npx*.json` は npm 公開後に使う例です。`mdn-translation-ja-mcp` はまだ npm に公開しておらず、公開日は未定です。公開されるまで、clone してビルドした `dist/index.js` を指定する既存の JSON を使ってください。

設定例では環境変数を絶対パスで指定します。省略すると、サーバープロセスの cwd の親にある兄弟ディレクトリを探します。cwd はクライアントごとに異なるため、省略は推奨しません。

| ディレクトリ | 対象 | 内容 |
| --- | --- | --- |
| [mcp/](./mcp/) | MCP 共通 | Claude Desktop、Claude Code、VS Code、MCP Inspector。stdio と HTTP |
| [cursor/](./cursor/) | Cursor 固有 | `translated-content/.cursor/mcp.json` の雛形（stdio / HTTP） |

Cursor の薄い Rule / Skill は接続例ではなく optional integration です。[integrations/cursor/](../integrations/cursor/) を参照してください。
