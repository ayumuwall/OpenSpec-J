export const CREATE_PROJECT_CHECK = `作成時の **プロジェクト確認** には \`openspec instructions create --json\` を使います。ストアを選択した場合は \`--store <id>\` を追加します。ルートの確認とエラーへの対処は、上記の手順に従います。古い CLI の JSON に \`root\` がない場合は、\`openspec list --json\` で確認し、ライフサイクルアクションを処理せずに進みます。`;

export const CREATE_BEFORE_CHECKPOINT = `\`lifecycleError\` があれば \`issues\` と \`fix\` を報告し、ファイル作成前に停止します。\`lifecycle.before\` があれば \`lifecycle.handling\` に従ってアクションを一度だけ処理します。`;

export const CREATE_COMPLETED_CHECKPOINT = `\`openspec new change\` に失敗したらエラーを報告して停止します。成功した場合は、計画用アーティファクトを書き込む前に、先ほどの応答に含まれる \`lifecycle.completed\` を \`lifecycle.handling\` に従って一度だけ処理します。アクションに失敗した場合は変更を残し、何が起きたかを報告します。利用者から再試行を求められた場合は、アクションがすでに行った処理を確認します。`;
