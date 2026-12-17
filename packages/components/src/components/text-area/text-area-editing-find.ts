import {
  MAX_FIND_MATCHES,
  type WarTextAreaFindMatch,
  type WarTextAreaFindOptions,
} from './text-area-editing-types.js';

function formatRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Finds all occurrences of `query` in `text` respecting case and whole-word options. */
export function getTextMatches(
  text: string,
  query: string,
  options: WarTextAreaFindOptions = {},
): WarTextAreaFindMatch[] {
  if (!text || !query) return [];
  let source = options.regex ? query : formatRegExp(query);
  if (options.wholeWord) {
    source = `\\b(?:${source})\\b`;
  }
  const flags = options.caseSensitive ? 'gu' : 'giu';
  let regex: RegExp;
  try {
    regex = new RegExp(source, flags);
  } catch {
    return [];
  }

  const matches: WarTextAreaFindMatch[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    if (end > start) {
      matches.push({ start, end });
    }
    if (match[0].length === 0) {
      regex.lastIndex += 1;
    }
    if (matches.length >= MAX_FIND_MATCHES) break;
  }
  return matches;
}

/** Replaces all matches of `query` with `replacement` and returns updated text + count. */
export function applyAllTextMatches(
  text: string,
  query: string,
  replacement: string,
  options: WarTextAreaFindOptions = {},
): { text: string; count: number } {
  const matches = getTextMatches(text, query, options);
  if (matches.length === 0) return { text, count: 0 };

  let rebuilt = '';
  let cursor = 0;
  for (const match of matches) {
    rebuilt += text.slice(cursor, match.start);
    rebuilt += replacement;
    cursor = match.end;
  }
  rebuilt += text.slice(cursor);
  return { text: rebuilt, count: matches.length };
}
