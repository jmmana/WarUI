/** Find and replace over plain text: pure functions with no editor behind them. */
import type {
  WarMarkdownEditorFindMatch,
  WarMarkdownEditorFindOptions,
} from './markdown-editor-types.js';

/** The matches of a search, or why the pattern cannot be read. */
export interface MarkdownEditorSearch {
  matches: WarMarkdownEditorFindMatch[];
  error: string | undefined;
}

const WORD = /[\p{L}\p{N}_]/u;

/** Drops the accents of a text and keeps, for each kept character, where it was. */
function formatWithoutDiacritics(text: string): {
  folded: string;
  offsets: number[];
} {
  let folded = '';
  const offsets: number[] = [];
  let at = 0;
  for (const char of text) {
    const plain = char.normalize('NFD').replace(/\p{M}/gu, '');
    for (let unit = 0; unit < plain.length; unit++) offsets.push(at);
    folded += plain;
    at += char.length;
  }
  offsets.push(at);
  return { folded, offsets };
}

/** Where a match ends in the original text: after the accents of its last letter. */
function getFoldedEnd(offsets: readonly number[], last: number): number {
  let next = last;
  while (next < offsets.length - 1 && offsets[next] === offsets[last - 1])
    next++;
  return offsets[next]!;
}

/** Whether no letter or digit touches either end of a match. */
function isWholeWord(text: string, start: number, end: number): boolean {
  const before = [...text.slice(Math.max(0, start - 2), start)].pop() ?? '';
  const after = [...text.slice(end, end + 2)][0] ?? '';
  return !WORD.test(before) && !WORD.test(after);
}

/** The regular expression for a query; throws when a `useRegex` pattern is invalid. */
function createPattern(
  query: string,
  options: WarMarkdownEditorFindOptions,
): RegExp {
  const source = options.useRegex
    ? query
    : query.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
  return new RegExp(source, options.matchCase ? 'gmu' : 'gimu');
}

/** Every match of `query` in `text`, with the line each one starts on. */
export function getTextMatches(
  text: string,
  query: string,
  options: WarMarkdownEditorFindOptions = {},
): MarkdownEditorSearch {
  if (!query) return { matches: [], error: undefined };
  const fold = options.ignoreDiacritics
    ? formatWithoutDiacritics(text)
    : undefined;
  let pattern: RegExp;
  try {
    pattern = createPattern(
      options.ignoreDiacritics ? formatWithoutDiacritics(query).folded : query,
      options,
    );
  } catch (error) {
    return { matches: [], error: (error as Error).message };
  }
  const haystack = fold?.folded ?? text;
  const matches: WarMarkdownEditorFindMatch[] = [];
  let line = 1;
  let counted = 0;
  for (
    let found = pattern.exec(haystack);
    found;
    found = pattern.exec(haystack)
  ) {
    // A pattern that matches nothing (`^`, `a*`) must still move on.
    if (!found[0]) {
      pattern.lastIndex +=
        (haystack.codePointAt(pattern.lastIndex) ?? 0) > 0xffff ? 2 : 1;
      continue;
    }
    const last = found.index + found[0].length;
    const start = fold ? fold.offsets[found.index]! : found.index;
    const end = fold ? getFoldedEnd(fold.offsets, last) : last;
    if (options.wholeWord && !isWholeWord(text, start, end)) continue;
    for (; counted < start; counted++) if (text[counted] === '\n') line++;
    matches.push({
      start,
      end,
      line,
      text: text.slice(start, end),
      groups: found.slice(1).map((group) => group ?? ''),
    });
  }
  return { matches, error: undefined };
}

/** The text that takes the place of a match; `$1`, `$&` and `$$` work with `useRegex`. */
export function formatReplacement(
  replacement: string,
  match: WarMarkdownEditorFindMatch,
  options: WarMarkdownEditorFindOptions,
): string {
  if (!options.useRegex) return replacement;
  return replacement.replace(/\$(\$|&|\d{1,2})/g, (whole, token: string) => {
    if (token === '$') return '$';
    if (token === '&') return match.text;
    return match.groups[Number(token) - 1] ?? whole;
  });
}

/** Replaces the given matches in one pass, so the new text is never searched again. */
export function formatReplacedText(
  text: string,
  matches: readonly WarMarkdownEditorFindMatch[],
  replacement: string,
  options: WarMarkdownEditorFindOptions,
): string {
  let out = '';
  let last = 0;
  for (const match of matches) {
    out +=
      text.slice(last, match.start) +
      formatReplacement(replacement, match, options);
    last = match.end;
  }
  return out + text.slice(last);
}
