# Cursor 向け接続例

Cursor で MCP サーバーを登録するための雛形です。Rules / Skills は必須ではありません。

- 手動（stdio）: [mcp.example.json](./mcp.example.json) を `translated-content/.cursor/mcp.json` にコピーし、絶対パスを書き換える
- 手動（HTTP）: 先に `npm run start:http` を起動し、[mcp.http.example.json](./mcp.http.example.json) を使う
- 一括: `mdn-translation-ja-mcp` で `npm run setup:translated-content-cursor`（`mcp.json` のみ生成。stdio。薄い Rule は `--with-rules`、workflow Skill は `--with-skills`）
- npm 公開後（stdio）: [mcp.npx.example.json](./mcp.npx.example.json)。パッケージはまだ npm に公開しておらず、公開日は未定です

`env` の `MDN_CONTENT_ROOT` / `MDN_TRANSLATED_CONTENT_ROOT` は絶対パスで指定します。省略すると Cursor がサーバーを起動した cwd（開いているワークスペース）の親を見ます。

`translated-content/.cursor/` は手元のローカル設定です。翻訳 PR に含めないでください。

薄い Rule や workflow Skill を足す場合は [integrations/cursor/](../../integrations/cursor/) を参照してください。
