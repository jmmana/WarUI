/** Version of the token category list shared by tokenizers, the `highlighter` hook and themes (CODEV-A02-F01). */
export const TOKEN_CONTRACT_VERSION = 1;

/** Stable, ordered list of token categories. New categories are only ever appended. */
export const tokenCategories = [
  'text',
  'keyword',
  'keyword-ddl',
  'keyword-dml',
  'keyword-control',
  'function',
  'function-aggregate',
  'procedure',
  'type',
  'identifier',
  'identifier-quoted',
  'qualifier',
  'parameter',
  'variable',
  'string',
  'number',
  'operator',
  'comment',
  'punctuation',
  'constant',
  'error',
] as const;

export type TokenCategory = (typeof tokenCategories)[number];

export interface CodeToken {
  /** Offset of the first character, in UTF-16 code units. */
  start: number;
  /** Offset after the last character. */
  end: number;
  category: TokenCategory;
  /** Free-form refinements such as `table`, `column`, `system`, `unterminated`. */
  modifiers: readonly string[];
}

const categorySet: ReadonlySet<string> = new Set(tokenCategories);

export function isTokenCategory(value: unknown): value is TokenCategory {
  return typeof value === 'string' && categorySet.has(value);
}

/**
 * Validates tokens produced by a third-party highlighter (CODEV-A12-F05): clamps ranges to the text,
 * drops malformed entries, maps unknown categories to `text`, sorts and removes overlaps.
 */
export function sanitizeTokens(
  input: unknown,
  length: number,
  max = 200_000,
): CodeToken[] {
  if (!Array.isArray(input)) return [];
  const out: CodeToken[] = [];
  for (const raw of input.slice(0, max) as unknown[]) {
    if (!raw || typeof raw !== 'object') continue;
    const t = raw as Record<string, unknown>;
    const start = Number(t.start);
    const end = Number(t.end);
    if (!Number.isInteger(start) || !Number.isInteger(end)) continue;
    const s = Math.max(0, Math.min(start, length));
    const e = Math.max(s, Math.min(end, length));
    if (e <= s) continue;
    const modifiers = Array.isArray(t.modifiers)
      ? (t.modifiers as unknown[])
          .filter((m): m is string => typeof m === 'string')
          .map((m) => m.replace(/[^a-z0-9_-]/gi, '').slice(0, 32))
          .filter(Boolean)
          .slice(0, 6)
      : [];
    out.push({
      start: s,
      end: e,
      category: isTokenCategory(t.category) ? t.category : 'text',
      modifiers,
    });
  }
  out.sort((a, b) => a.start - b.start || a.end - b.end);
  const clean: CodeToken[] = [];
  let cursor = 0;
  for (const t of out) {
    if (t.start < cursor) continue;
    clean.push(t);
    cursor = t.end;
  }
  return clean;
}
