# FAQ

> 個別のページを設けるほどではない質問に、簡潔に答えます。

<!-- WIP、TODO に記載済み：このページは未執筆のため、サイトでは非公開。
2026-08-21 に `website/docs.sync.config.mjs` で該当セクションをコメントアウトした。
構成とこのページへのリンクを維持するため、ファイルは残す。本文を執筆したら同期設定へ戻す。 -->

<!-- 各項目は、短い回答か、その話題を扱うページへのリンクだけにする。手順は置かない（README の「FAQ は短く答える」規則）。
更新とアンインストールは `installation.md` へ移した。スキルが見つからない場合の修正方法と、サポートを受ける方法は `troubleshooting.md` で扱う。
Git に関する質問には 1 行で「はい」と答え、チーム規約を扱う `guides/teams.md` へ案内する。本文がない見出しは骨組み。 -->

## openspec/ を Git へコミットする必要はありますか？

## ターミナルとチャットでは、それぞれ何を実行しますか？

## 使用中のツールで OpenSpec は動作しますか？

[サポート一覧](../reference/supported-tools.md)に掲載されていれば動作します。init でその ID を選んでください。一覧になくても共有`.agents/skills/`フォルダを読み込むツールなら、**Other / Universal**（`--tools agents`）を選びます。サポート一覧の Other / Universal の節で説明しています。ツール固有のフォルダだけを読み込む場合は、そのフォルダを `.agents/skills/` へリンクしてください（[別のツールをリンクする](../reference/supported-tools.md#link-another-tool)）。

## 以前の /openspec:\* コマンドはどこへ移りましたか？
