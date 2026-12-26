# Examples

MCP サーバーの接続設定例です。クライアント固有の形式だけが異なります。サーバー側の契約は同じです（`node dist/index.js` と `MDN_CONTENT_ROOT` / `MDN_TRANSLATED_CONTENT_ROOT`）。

設定例では環境変数を絶対パスで指定します。省略すると、サーバープロセスの cwd の親にある兄弟ディレクトリを探します。cwd はクライアントごとに異なるため、省略は推奨しません。

| ディレクトリ | 対象 | 内容 |
| --- | --- | --- |
| [mcp/](./mcp/) | MCP 共通 | Claude Desktop、Claude Code、VS Code、MCP Inspector。stdio と HTTP |
| [cursor/](./cursor/) | Cursor 固有 | `translated-content/.cursor/mcp.json` の雛形（stdio / HTTP） |

Cursor の薄い Rule / Skill は接続例ではなく optional integration です。[integrations/cursor/](../integrations/cursor/) を参照してください。
