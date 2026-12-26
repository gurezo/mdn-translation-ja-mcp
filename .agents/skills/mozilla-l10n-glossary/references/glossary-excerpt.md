---
sourceUrl: https://github.com/mozilla-japan/translation/wiki/Mozilla-L10N-Glossary
retrievedAt: "2026-03-22"
description: MDN 翻訳で頻出する用語の抜粋。{{glossary}} 第2引数は src/shared/data/glossary-terms.json を参照。
---

# Mozilla L10N 用語集（抜粋）

機械用の第 2 引数は `src/shared/data/glossary-terms.json` と揃える。用語 ID の大文字小文字は MDN マクロに合わせて照合する。

| slug | 英語 | 日本語 | 備考 |
| --- | --- | --- | --- |
| compile | compile | コンパイル | 動詞・名詞とも「コンパイル」。第 2 引数は `Compile (コンパイル)` |
| jit | Just-In-Time Compilation (JIT) | 実行時コンパイル (JIT) | 用語集ページの表記に合わせる。第 2 引数は `JIT (実行時コンパイル)` |
| api | API | API | 頭字語は表記ガイドラインに従い統一 |
| browser | browser | ブラウザー | 表記ガイドラインに合わせる（「ブラウザ」は不採用） |
| css | CSS | CSS | 言語名としてそのまま |
| dom | DOM | DOM | Document Object Model の略称 |
| html | HTML | HTML | マークアップ言語名 |
| http | HTTP | HTTP | プロトコル名 |
| https | HTTPS | HTTPS | HTTP over TLS の略称 |
| javascript | JavaScript | JavaScript | 言語名 |
| computed_value | computed value | 計算値 | CSS 用語。カタカナにしない |
| user_agent | user agent | ユーザーエージェント | 長音あり |
| request_header | Request header | リクエストヘッダー | 長音あり |
| response_header | Response header | レスポンスヘッダー | 長音あり |
| forbidden_request_header | Forbidden request header | 禁止リクエストヘッダー | 長音あり |
| representation_header | Representation header | 表現ヘッダー | 長音あり |
| cors-safelisted_request_header | CORS-safelisted request header | CORS セーフリストリクエストヘッダー | 長音あり |
| cors-safelisted_response_header | CORS-safelisted response header | CORS セーフリストレスポンスヘッダー | 長音あり |
| bcp_47_language_tag | BCP 47 language tag | BCP 47 言語タグ | 用語集ページの表記に合わせる |
| origin | origin | オリジン | |
| aspect_ratio | aspect ratio | アスペクト比 | |
| mime_type | MIME type | MIME タイプ | 英数字の前後に半角スペース |
| scroll_container | scroll container | スクロールコンテナー | 長音あり |
| viewport | viewport | ビューポート | |
| color_space | color space | 色空間 | |
| css_pixel | CSS pixel | CSS ピクセル | 英数字の前後に半角スペース |
| void_element | void element | 空要素 | |
| replaced_elements | replaced elements | 置換要素 | |
| interpolation | interpolation | 補間 | |
| inset_properties | inset properties | インセットプロパティ | |
| fetch_directive | Fetch directive | フェッチディレクティブ | |
| function | function | 関数 | |
| truthy | truthy | 真値 | |
| falsy | falsy | 偽値 | |
| protocol | protocol | プロトコル | |
| object | object | オブジェクト | |
| accessible_name | accessible name | アクセシブル名 | |
| browsing_context | browsing context | 閲覧コンテキスト | |
| camel_case | camel_case / camel case | キャメルケース | マクロ ID は両方ある |
| nonce | Nonce | ノンス | |
| url | URL | URL | 頭字語はそのまま |
| ascii | ASCII | ASCII | 頭字語はそのまま |
| cors | CORS | CORS | 頭字語はそのまま |
| xml | XML | XML | 頭字語はそのまま |
| json | JSON | JSON | 頭字語はそのまま |
| svg | SVG | SVG | 頭字語はそのまま |
| utf-8 | UTF-8 | UTF-8 | 頭字語はそのまま |
| tls | TLS | TLS | 頭字語はそのまま |
| tcp | TCP | TCP | 頭字語はそのまま |
| rtp | RTP | RTP | 頭字語はそのまま。SRTP とは別語 |
| ice | ICE | ICE | 頭字語はそのまま |
| sdp | SDP | SDP | 頭字語はそのまま |
| stun | STUN | STUN | 頭字語はそのまま |
| turn | TURN | TURN | 頭字語はそのまま |
| webdav | WebDAV | WebDAV | 固有名はそのまま |
| webgl | WebGL | WebGL | 固有名はそのまま |
| windowproxy | WindowProxy | WindowProxy | 固有名はそのまま |

## {{glossary}} マクロ

```markdown
{{glossary("compile", "Compile (コンパイル)")}}
{{glossary("function", "関数")}}
```

1 引数の `{{glossary("id")}}` は英語の id がそのまま表示される。第2引数に訳語を入れる。

MCP ツール `mdn_trans_replace_glossary` は `src/shared/data/glossary-terms.json` に基づき第2引数を補完する。
