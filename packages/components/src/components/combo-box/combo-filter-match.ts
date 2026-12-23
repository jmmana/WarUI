/** Matching modes the fast filter understands. */
export type FastMode = 'contains' | 'startsWith' | 'wordStart' | 'fuzzy';

export interface FoldOptions {
  caseSensitive?: boolean;
  ignoreDiacritics?: boolean;
}

/** Normalizes text once so the hot loop can compare plain strings. */
export function formatFoldedText(
  text: string,
  options: FoldOptions = {},
): string {
  let out = text.normalize('NFKC');
  if (options.ignoreDiacritics)
    out = out.normalize('NFD').replace(/\p{M}/gu, '');
  return options.caseSensitive ? out : out.toLowerCase();
}

/** Whether a folded label matches a folded query. */
export function isFoldedMatch(
  label: string,
  query: string,
  mode: FastMode,
): boolean {
  if (query === '') return true;
  switch (mode) {
    case 'startsWith':
      return label.startsWith(query);
    case 'wordStart':
      return (
        label.startsWith(query) ||
        label.includes(` ${query}`) ||
        label.includes(`-${query}`)
      );
    case 'fuzzy': {
      let at = 0;
      for (const ch of query) {
        at = label.indexOf(ch, at);
        if (at < 0) return false;
        at += 1;
      }
      return true;
    }
    default:
      return label.includes(query);
  }
}

/** Indices of the labels that match, searching only `among` when it is given. */
export function getFilteredLabels(
  labels: readonly string[],
  query: string,
  mode: FastMode,
  among?: readonly number[],
): number[] {
  const out: number[] = [];
  if (among) {
    for (const i of among)
      if (isFoldedMatch(labels[i] ?? '', query, mode)) out.push(i);
    return out;
  }
  for (let i = 0; i < labels.length; i += 1)
    if (isFoldedMatch(labels[i]!, query, mode)) out.push(i);
  return out;
}
