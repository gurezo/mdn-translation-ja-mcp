---
title: Troubleshooting
category: 利用者向け
---

# トラブルシュート

導入や接続で止まったときは、まず `npm run doctor` を実行します。症状ごとの確認先は次の表です。セットアップ手順は [Getting Started](./getting-started.md)、クライアント設定は [Client Integration](./client-integration.md)、ツールの呼び方は [MCP Tools](./mcp-tools.md) です。

| 症状 | 確認すること |
| --- | --- |
| HTTP で MCP に接続できない | **`npm run start:http` が起動しているか**。クライアントの `url`（ホスト・ポート・パス `/mcp`）が一致しているか。[Client Integration](./client-integration.md) も参照する。 |
| MCP が起動しない / `Cannot find module` | `npm run build` 済みか。stdio のときは `args` のパスが **`dist/index.js` の絶対パス**か。[Getting Started](./getting-started.md) の「サーバーのビルド」を見る。 |
| `npx mdn-translation-ja-mcp` が失敗する | パッケージはまだ npm に公開していない。公開までは clone してビルドした `dist/index.js` を使う。[Getting Started](./getting-started.md) の「npm 公開後の npx 起動」を見る。 |
| `dist/index.js` が無い | リポジトリルートで `npm install` と `npm run build`。 |
| ワークスペースが解決できない | `MDN_CONTENT_ROOT` と `MDN_TRANSLATED_CONTENT_ROOT` は **両方**セットするか、**両方**未設定にする。 |
| `content` / `translated-content` が見つからない | 環境変数を絶対パスで指定しているか。省略している場合は、サーバープロセスの cwd の親に両方があるか。`files/en-us` / `files/ja` があるかも見る。`npm run doctor` で一括確認できる。 |
| 名前だけの空フォルダでエラーになる | `content` には `files/en-us`、`translated-content` には `files/ja` がディレクトリとして必要。fork したリポジトリを clone し直す。 |
| `mdn_trans_commit_get` が git 関連で失敗する | `content` が **fork した [mdn/content](https://github.com/mdn/content) を clone** したリポジトリか、対象ファイルが追跡されているか。 |
| Node のバージョンエラー | `package.json` の `engines` は `node >= 24`。`npm run doctor` でも確認できる。 |
| `mdn_trans_review` がシェルで見つからない | **MCP ツールとして呼ぶ**（`npm start` では解決しない）。クライアントにサーバーが接続済みか。[MCP Tools](./mcp-tools.md) を見る。フォールバック: `npm run mdn:trans:review -- --jaFile=files/ja/.../index.md` |
