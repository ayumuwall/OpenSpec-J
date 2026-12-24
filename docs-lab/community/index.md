# コミュニティ

> OpenSpec コミュニティが作成したワークフローとツールを探す。

スキーマとプロジェクトはそれぞれの作者が独立して管理しており、OpenSpec の公式サポートの対象外です。設定手順と問い合わせ先は各リポジトリで確認してください。

## カスタムスキーマの例

スキーマを試すには、各リポジトリのインストール手順に従ってください。独自スキーマの作成と共有については、[スキーマ](../customize/schemas.md)を参照してください。

| スキーマ | 主な機能 |
|---|---|
| [intent-driven](https://github.com/intent-driven-dev/openspec-schemas/tree/main/openspec/schemas/intent-driven) | 変更の意図を明確にし、アーキテクチャ上の決定を ADR に記録します。 |
| [nanopm](https://github.com/nmrtn/nanopm/tree/main/openspec-schema) | プロダクト監査、戦略、PRD を OpenSpec の提案、設計、タスクに反映します。 |
| [epic-driven](https://github.com/IvanFeric/openspec-epic-driven/tree/main/openspec/schemas/epic-driven) | エピックを複数の子ストーリーに分け、全体の進捗を追跡します。 |
| [superpowers-bridge](https://github.com/JiangWay/openspec-schemas/tree/main/superpowers-bridge) | OpenSpec の計画用アーティファクトと Superpowers の実行スキルを連携させます。 |
| [anvil](https://github.com/jikkujoyce/openspec-schemas/tree/main/schemas/anvil) | 反証の観点からのレビューを追加し、仕様のシナリオをテストに対応付けて成否を追跡します。 |
| [egm](https://github.com/lutfi-zain/openspec-schema-egm) | 実装前に複数回、反証の観点からレビューします。 |
| [e2e-runbooks](https://github.com/Lukk17/openspec-schemas/tree/master/openspec/schemas/e2e-runbooks) | 繰り返し実行できる E2E テストの手順書を定義し、実行結果を記録します。 |
| [ml-research](https://github.com/idealo/openspec-schemas/tree/main/openspec/schemas/ml-research) | 機械学習の実験を評価基準と結果の記録に沿って進めます。 |
| [secure-by-design](https://github.com/imsatinath/openspec-secure-by-design/tree/main/secure-by-design) | 変更ごとのリスクに応じて、既定のワークフローに脅威モデリング、セキュリティ計画、脆弱性の確認を追加します。 |
| [code-migration](https://github.com/ryukirin/openspec-code-migration/tree/main/skills/migration-setup/schema/code-migration) | 既存の動作を保ちながら、レガシーシステムを新しい言語や技術構成へ移行します。 |
| [specwright](https://github.com/sh1ny/specwright/tree/main/schemas/specwright) | 変更の複雑さに合わせて設計とレビューの深さを調整し、要件にテストを対応付けます。 |
| [ks-gated](https://github.com/MiLoe255/ks-kompass/tree/main/schemas/ks-gated) | タスクを作成する前に、変更ごとに重要度と AI に任せる範囲を分類する必要があります。実装に入る前に、エージェントが人に確認を求めます。 |

## コミュニティプロジェクト

| プロジェクト | 主な機能 |
|---|---|
| [OpenSpec Workbench](https://github.com/VeryComplexAndLongName/OpenSpec-UI) | OpenSpec の変更を担当するエージェントを実行・監督するデスクトップおよび Web UI です。 |
| [openspec-guard](https://github.com/guillaume-flambard/spec-guard) | Vitest または Jest のテストがカバーする OpenSpec のシナリオを報告する CLI と GitHub Action です。 |
| [rightcommit](https://github.com/rightcommit/rightcommit/blob/main/ADD-OPENSPEC.md) | セルフホスト環境で Claude Code、Codex、Pi を使って OpenSpec のワークフローを実行し、必要に応じて提案をレビューします。 |
| [opsx-board](https://github.com/uzi0espil/opsx-board) | 変更の進捗、トークン使用量、プルリクエスト、次の手順を追跡する Claude Code 向けダッシュボードです。 |
| [SpecTater](https://github.com/morhaf-ko/spectater) | ブラウザーで OpenSpec のアーティファクトをレビューし、コーディングエージェントへ直接フィードバックします。 |
| [herdr-openspec](https://github.com/optioni/herdr-openspec) | エージェントと作業しながら、OpenSpec の変更、アーティファクト、タスクの進捗を確認できるターミナル用ダッシュボードです。 |
| [openspec-steward](https://github.com/codecicada/openspec-steward) | 変更ワークフローを自動化し、シナリオの不足や仕様とのずれを CI で検出する Claude Code プラグインです。 |
| [living-architecture](https://github.com/MotleyAI/living-architecture) | OpenSpec で変更を計画し、コードを LikeC4 のアーキテクチャモデルと照合する Claude Code プラグインと CLI です。 |
| [spec-ctx](https://github.com/sonqh/spec-ctx) | 要件とシナリオに安定した ID を割り当て、各タスクに関係する仕様をエージェントへ渡す CLI です。 |
| [harness-sample](https://github.com/ccalabro/harness-sample) | 人が仕様を承認し、複数のエージェントが連携して作業する例を示す Python プロジェクトです。 |

## スキーマやプロジェクトを掲載する

OpenSpec を使って作ったスキーマやプロジェクトを掲載できます。

掲載には、公開リポジトリ、オープンソースライセンス、OpenSpec の使い方を記したドキュメントが必要です。プロプライエタリなホスティングサービスがなくても動作する必要があります。任意で利用できるホスティングサービスは提供できます。

[本家のリポジトリで issue を作成](https://github.com/Fission-AI/OpenSpec/issues/new/choose)し、名前、リポジトリへのリンク、ライセンス、利用者にできることを説明する1文を添えてください。事実を記載し、宣伝文句や紹介リンク、トラッキング用リンクは避けてください。

掲載内容の更新や削除も同じ手順で依頼できます。
