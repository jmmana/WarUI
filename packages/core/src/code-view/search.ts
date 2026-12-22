/** Line by line search (CODEV-A23); no tokenizer needed. */
import type { CodeToken } from './tokens.js';

export interface SearchOptions {
  caseSensitive?: boolean;
  wholeWord?: boolean;
  regex?: boolean;
  max?: number;
  /** Only keep matches that lie inside tokens of these categories (CODEV-A23-F07). */
  categories?: readonly string[];
  /** Time budget in milliseconds for the whole search (CODEV-A23-F04); default 200. */
  budgetMs?: number;
}

export interface SearchOutcome {
  matches: SearchMatch[];
  /** `invalid` for a bad regular expression, `slow` when the time budget ran out. */
  error?: 'invalid' | 'slow';
}

export interface SearchMatch {
  line: number;
  start: number;
  end: number;
}

/** Finds matches line by line; invalid regular expressions return no matches (CODEV-A23-F02). */
export function findMatches(
  lines: readonly string[],
  query: string,
  options: SearchOptions = {},
  tokens?: readonly (readonly CodeToken[])[],
): SearchMatch[] {
  return searchLines(lines, query, options, tokens).matches;
}

/** Like `findMatches` but also reports an invalid pattern or an exhausted time budget (CODEV-A23-F04). */
export function searchLines(
  lines: readonly string[],
  query: string,
  options: SearchOptions = {},
  tokens?: readonly (readonly CodeToken[])[],
): SearchOutcome {
  if (!query) return { matches: [] };
  let source = options.regex
    ? query
    : query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (options.wholeWord) source = `\\b(?:${source})\\b`;
  let re: RegExp;
  try {
    re = new RegExp(source, options.caseSensitive ? 'g' : 'gi');
  } catch {
    return { matches: [], error: 'invalid' };
  }
  const max = options.max ?? 10_000;
  const deadline = Date.now() + (options.budgetMs ?? 200);
  const cats = options.categories?.length ? new Set(options.categories) : null;
  const out: SearchMatch[] = [];
  for (let i = 0; i < lines.length && out.length < max; i++) {
    if (Date.now() > deadline) return { matches: out, error: 'slow' };
    re.lastIndex = 0;
    for (
      let m = re.exec(lines[i]!);
      m && out.length < max;
      m = re.exec(lines[i]!)
    ) {
      if (m[0] === '') {
        re.lastIndex++;
        continue;
      }
      const start = m.index;
      const end = start + m[0].length;
      if (cats) {
        const inside = (tokens?.[i] ?? []).some(
          (t) => cats.has(t.category) && t.start <= start && t.end >= end,
        );
        if (!inside) continue;
      }
      out.push({ line: i + 1, start, end });
    }
  }
  return { matches: out };
}
