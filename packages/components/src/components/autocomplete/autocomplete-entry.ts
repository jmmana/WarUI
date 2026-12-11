/** Pure helpers of the free-text entry pipeline (normalise, tokenise, compare). */

export interface AutoCompleteEntryOptions {
  trim?: boolean;
  collapseWhitespace?: boolean;
  entryCase?: 'none' | 'lower' | 'upper';
  normalize?: (text: string) => string;
}

export function autoCompleteNormalizeEntry(
  text: string,
  options: AutoCompleteEntryOptions = {},
): string {
  let out = text;
  if (options.trim !== false) out = out.trim();
  if (options.collapseWhitespace) out = out.replace(/\s+/g, ' ');
  if (options.entryCase === 'lower') out = out.toLowerCase();
  else if (options.entryCase === 'upper') out = out.toUpperCase();
  return options.normalize ? options.normalize(out) : out;
}

export type AutoCompleteCompare =
  | 'exact'
  | 'case-insensitive'
  | 'accent-insensitive'
  | ((text: string) => string);

/** Key used to decide whether two entries are equal. */
export function autoCompleteEntryKey(
  text: string,
  compare: AutoCompleteCompare = 'case-insensitive',
): string {
  if (typeof compare === 'function') return compare(text);
  if (compare === 'exact') return text;
  const lower = text.toLowerCase();
  return compare === 'accent-insensitive'
    ? lower.normalize('NFD').replace(/[̀-ͯ]/g, '')
    : lower;
}

const FULL_WIDTH: Readonly<Record<string, string>> = {
  '，': ',',
  '；': ';',
  '、': ',',
  '　': ' ',
};

/**
 * Splits text on delimiters (characters or a pattern), honouring double quotes so that a quoted
 * value may contain a delimiter. Full-width delimiters count as their ASCII twins.
 */
export function autoCompleteTokenize(
  text: string,
  separators: readonly string[] | RegExp = [','],
  options: { quote?: string; maxEntries?: number } = {},
): string[] {
  const quote = options.quote ?? '"';
  const folded = [...text].map((c) => FULL_WIDTH[c] ?? c).join('');
  const isSep = (c: string): boolean =>
    separators instanceof RegExp
      ? new RegExp(separators.source).test(c)
      : separators.includes(c);
  const out: string[] = [];
  let cur = '';
  let quoted = false;
  for (const c of folded) {
    if (c === quote) {
      quoted = !quoted;
      continue;
    }
    if (!quoted && (isSep(c) || c === '\n' || c === '\r')) {
      out.push(cur);
      cur = '';
    } else cur += c;
  }
  out.push(cur);
  const entries = out.map((s) => s.trim()).filter(Boolean);
  return options.maxEntries ? entries.slice(0, options.maxEntries) : entries;
}

/** Status of one parsed entry for a paste preview. */
export type AutoCompleteEntryStatus =
  'new' | 'existing' | 'duplicate' | 'invalid';
