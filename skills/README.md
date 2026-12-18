# skills.sh 向け OpenSpec スキル

[skills.sh](https://skills.sh) に対応したエージェントに、OpenSpec のワークフロー用スキルをインストールできます。

```bash
npx skills add ayumuwall/OpenSpec-J
```

ここにある各 `openspec-*/SKILL.md` は、`openspec init` がプロジェクトへ書き込むものと同じスキルです。スキルは `openspec` CLI を使います。CLI、プロジェクトのひな形（`openspec/`）、スラッシュコマンドをまとめてセットアップするには、次のコマンドを実行してください。

```bash
npx @ayumuwall/openspec@latest init
```

> これらのファイルはスキルテンプレートから生成されるため、手動で編集しないでください。テンプレートを変更した後は `pnpm build && pnpm generate:skills` を実行してください。内容に差異があると `skillssh-parity.test.ts` が失敗します。
