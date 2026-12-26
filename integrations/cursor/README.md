# Cursor optional integration

MCP クライアントはサーバーを登録するだけで、Tools / Resources / Prompts による標準翻訳フローを実行できます。このディレクトリは **Cursor 専用の補助**です。必須ではありません。

正本の手順は MCP Prompt（`mdn_translate` / `mdn_sync` / `mdn_review`）と Resources（`mdn://guidelines/*`）です。ここに置く Rule / Skill はそれを置き換えません。

## 最低限（必須）

Cursor で使う場合に必要なのは MCP 接続設定だけです。接続 JSON の正本は [examples/cursor/mcp.example.json](../../examples/cursor/mcp.example.json) です。

- 手動: 上記 JSON を `translated-content/.cursor/mcp.json` にコピーし、絶対パスを書き換える
- 一括: `mdn-translation-ja-mcp` で `npm run setup:translated-content-cursor`（`mcp.json` のみ生成）

`translated-content/.cursor/` は手元のローカル設定です。翻訳 PR に含めないでください。

## 配置

translated-content へ入れる Cursor 任意資産の配布元は、このディレクトリです。

| 配布元                                                                 | translated-content での置き場              | 役割                                                |
| ---------------------------------------------------------------------- | ------------------------------------------ | --------------------------------------------------- |
| [rules/01-mdn-mcp-tools.mdc](./rules/01-mdn-mcp-tools.mdc)             | `.cursor/rules/01-mdn-mcp-tools.mdc`       | ツール名をシェルと誤認しにくくする薄い Rule         |
| [skills/mdn-translation-workflow/](./skills/mdn-translation-workflow/) | `.cursor/skills/mdn-translation-workflow/` | Skill ピッカーから `mdn_translate` 相当の手順を開く |

次のものは translated-content へ入れません。

| 場所                                                  | 役割                                                                                          |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `.agents/skills/` のガイドライン 4 本                 | MCP Resources（`mdn://guidelines/*` / `mdn://glossary`）の正本。翻訳時は Resource を読む      |
| `.agents/skills/harvest-review-findings`              | 本リポジトリで閉じた JA PR のレビュー指摘を集め、ガイドライン Skills を更新するメンテナ作業用 |
| 本リポジトリの `.cursor/rules/` と `.cursor/mcp.json` | このリポジトリを Cursor で開いて開発するときの設定                                            |

本リポジトリの `.cursor/skills` は `integrations/cursor/skills` へのシンボリックリンクです。正本の編集は `integrations/cursor/skills/` で行います。

## 任意で足すもの

| 資産                                                                   | 入れると良くなること                                                   |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| [rules/01-mdn-mcp-tools.mdc](./rules/01-mdn-mcp-tools.mdc)             | Cursor エージェントが `mdn_trans_*` をシェルコマンドと誤認しにくくなる |
| [skills/mdn-translation-workflow/](./skills/mdn-translation-workflow/) | Cursor の Skill ピッカーから `mdn_translate` 相当の手順を開ける        |

どちらも Prompts / Resources の代替ではありません。Cursor のエージェント UX を足したいときだけ導入します。Rules / Skills がなくても、MCP サーバー登録だけで基本フローは実行できます。

### 薄い Rule を入れる

```bash
cd mdn-translation-ja-mcp
npm run setup:translated-content-cursor -- --with-rules
# または
cp integrations/cursor/rules/01-mdn-mcp-tools.mdc ../translated-content/.cursor/rules/
```

### workflow Skill を入れる

```bash
cd mdn-translation-ja-mcp
npm run setup:translated-content-cursor -- --with-skills
# Rule と一緒に入れる場合
npm run setup:translated-content-cursor -- --with-rules --with-skills
# または手動コピー
mkdir -p ../translated-content/.cursor/skills
cp -R integrations/cursor/skills/mdn-translation-workflow ../translated-content/.cursor/skills/
```

## 既存の配置からの移行

以前の案内は、次のシンボリックリンクでした。

```bash
ln -s ../mdn-translation-ja-mcp/.cursor/skills translated-content/.cursor/skills
```

旧 symlink や手コピーが残っていても、翻訳フローは動きます。新しい正本へ合わせるときは、古い `translated-content/.cursor/skills` を外してから setup を再実行します。

```bash
# translated-content 側の古い Skill 配置を外す
rm -rf ../translated-content/.cursor/skills

cd mdn-translation-ja-mcp
npm run setup:translated-content-cursor -- --with-skills
```

`.cursor/skills` がディレクトリの symlink のまま `--with-skills` を実行すると、コピー先がリンク先へ書き込まれることがあります。更新するときは先に symlink を外してください。
