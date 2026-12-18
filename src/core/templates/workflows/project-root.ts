/**
 * ワークフロースキルとルーターのテンプレートで共有するプロジェクトルートの確認手順。
 *
 * Generated skills and commands are installed once per machine, so they are
 * offered in every repository the agent opens - including repositories that
 * never ran `openspec init`. Nothing stops the workflow there: `openspec new
 * change` falls back to an implicit root and creates `openspec/` in whatever
 * directory the agent happens to be in.
 *
 * `openspec list --json` はルートを作成せずにその有無を確認する。
 *
 * ワークフロースキルは書き込み前に確認する。ルーターはプロジェクト固有の質問に答える前や
 * ワークフローの選択前に確認する。一般的なヘルプ、セットアップ、トラブルシューティングでは
 * 確認不要。
 *
 * 復旧方針は CLI が決める。診断の `recovery` に従い、エージェントが `fix` を実行するか
 * 停止するかを最初に判断するため、エラーコード別の分岐はスキル側に不要。
 *
 * ルートが解決できない場合、宣言されたストアに問題があるプロジェクトと、
 * OpenSpec を使っていないプロジェクトを区別する。後者では自動選択されたスキルは
 * 実行を中止し、明示的な依頼なら進め方を確認する（#1645）。
 */
function buildProjectRootGuard(options: {
  leadIn: string;
  stopAction: string;
}): string {
  return `**プロジェクトの確認:** ${options.leadIn}\`openspec list --json\` を実行します（ストアを選択している場合は \`--store <id>\` を指定）。終了コードが 0 以外でも JSON を読んでください。

OpenSpec の JSON エラーに \`recovery: agent\` がある場合は、\`fix\` に従って対処し、実施内容をユーザーに伝えてから失敗したコマンドを再実行します。復旧に失敗した場合や、権限が不足している場合は、停止してエラーを報告してください。\`recovery: user\` の場合は停止し、エラーと修正方法をユーザーに示します。

\`root\` がオブジェクトなら続行します。\`"root": null\` の場合は、未初期化と判断する前にステータスを確認します。\`openspec new change\` などのコマンドは副作用としてルートを作成することがあります。

\`"root": null\` で、\`status\` のエラーメッセージにこのプロジェクトの \`openspec/config.yaml\`（または \`config.yml\`）のパスがあり、「での宣言:」または「のストア宣言が不正です:」と続く場合、プロジェクトは OpenSpec を使っていますが、宣言したストアを解決できません。${options.stopAction}、エラーの \`message\` と \`fix\` をユーザーに示します。以下の分岐には進まないでください。

それ以外でルートがない場合は、このワークフローを使うに至った経緯に応じて対応します:

- **自動選択した場合**: ユーザーから OpenSpec やこのスキルの指定もスキル名での呼び出しもなく、エージェント自身がこのワークフローを選んだ場合です。OpenSpec の使用をやめ、OpenSpec がインストールされていない場合と同じように、通常どおり依頼に対応してください。セットアップを求めたり、OpenSpec のセットアップに言及したりしないでください。
- **OpenSpec を明示的に指定された場合**: ユーザーが OpenSpec やこのスキルを指定した場合、またはスキル名で呼び出した場合です。${options.stopAction}、次のどの方法で進めるかを尋ね、回答を待ちます。このプロジェクトをセットアップする（\`openspec init\`）、既存のストアを対象にする（\`--store <id>\`）、または今回の依頼を OpenSpec を使わずに進める、の3通りです。

どちらの場合も、副作用としてルートを作成してはいけません。ユーザーが依頼するまでは \`openspec init\` を実行せず、\`openspec/\` 配下のファイルを手作業で作成せず、コマンドによる自動作成も避けてください。`;
}

export const PROJECT_ROOT_GUARD = buildProjectRootGuard({
  leadIn:
    'この手順は、すでに OpenSpec を使っているプロジェクトを対象とします。最初の書き込み操作（`new change`、`archive`、`sync specs`、アーティファクトファイルの作成など）の前に、プロジェクトにルートがあることを確認してください。',
  stopAction: '書き込み前に停止し',
});

export const ROUTER_PROJECT_ROOT_GUARD = buildProjectRootGuard({
  leadIn:
    '一般的なヘルプ、セットアップ、トラブルシューティング（`references/answers.md`）にはプロジェクトルートは不要です。プロジェクト固有の依頼では、回答する前、OpenSpec を使うか判断する前、またはワークフローを選ぶ前にルートを確認してください。',
  stopAction: '停止し',
});
