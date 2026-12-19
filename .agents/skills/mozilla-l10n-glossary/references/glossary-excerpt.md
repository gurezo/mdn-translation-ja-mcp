---
sourceUrl: https://github.com/mozilla-japan/translation/wiki/Mozilla-L10N-Glossary
retrievedAt: "2026-03-22"
description: MDN 翻訳で頻出する用語の抜粋。{{glossary}} 第2引数は src/shared/data/glossary-terms.json を参照。
---

# Mozilla L10N 用語集（抜粋）

| slug | 英語 | 日本語 | 備考 |
| --- | --- | --- | --- |
| compile | compile | コンパイル | 動詞・名詞とも「コンパイル」 |
| jit | Just-In-Time Compilation (JIT) | 実行時コンパイル (JIT) | 用語集ページの表記に合わせる |
| api | API | API | 頭字語は表記ガイドラインに従い統一 |
| browser | browser | ブラウザー | 表記ガイドラインに合わせる（「ブラウザ」は不採用） |
| css | CSS | CSS | 言語名としてそのまま |
| dom | DOM | DOM | Document Object Model の略称 |
| html | HTML | HTML | マークアップ言語名 |
| http | HTTP | HTTP | プロトコル名 |
| https | HTTPS | HTTPS | HTTP over TLS の略称 |
| javascript | JavaScript | JavaScript | 言語名 |
| computed_value | computed value | 計算値 | CSS 用語。カタカナにしない |

## {{glossary}} マクロ

```markdown
{{glossary("compile", "Compile (コンパイル)")}}
{{glossary("function", "関数")}}
```

1 引数の `{{glossary("id")}}` は英語の id がそのまま表示される。第2引数に訳語を入れる。

MCP ツール `mdn_trans_replace_glossary` は `src/shared/data/glossary-terms.json` に基づき第2引数を補完する。
