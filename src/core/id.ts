/**
 * The one kebab id grammar. Store ids, change ids, and legacy initiative ids
 * all share it.
 */
export const KEBAB_ID_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

export function isKebabId(value: string): boolean {
  return KEBAB_ID_REGEX.test(value);
}

/**
 * 任意の名前を可能な範囲で kebab-case にする。camelCase/PascalCase の境界を分け、
 * 連続する非英数字を1つのハイフンに置換して小文字にする。
 * Git リポジトリ名からストア ID の候補を作るための処理であり、
 * 使用前に {@link isKebabId} で検証する。
 */
export function toKebabCase(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

/** Human rendering of the grammar, shared so the wording never forks. */
export const KEBAB_ID_DESCRIPTION =
  'は英小文字と数字を使い、単語をハイフン 1 つで区切る kebab-case でなければなりません';

/** The fix-line twin of KEBAB_ID_DESCRIPTION, shared for the same reason. */
export const KEBAB_ID_FIX =
  '英小文字と数字を使い、単語をハイフン 1 つで区切る kebab-case を使用してください。';

/**
 * The folder-safe-name grammar (store ids layer the kebab grammar on
 * top of it; workset member labels use it alone). Returns a problem
 * description, or null when valid.
 */
export function folderStyleNameProblem(
  value: string,
  label: string
): string | null {
  if (value.length === 0) {
    return `${label}を空にすることはできません`;
  }

  if (value === '.' || value === '..') {
    return `${label}に '${value}' は使用できません`;
  }

  if (/[\\/]/u.test(value)) {
    return `${label}にパス区切り文字を含めることはできません`;
  }

  return null;
}
