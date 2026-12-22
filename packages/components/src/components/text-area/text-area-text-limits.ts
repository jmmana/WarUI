import {
  MAX_HIGHLIGHT_MATCHES,
  type WarTextAreaCountMode,
} from './text-area-field-types.js';
import {
  computeText,
  getSegmentGraphemes,
  getTextByUnits,
  parseLines,
} from './text-area-text-counting.js';

/** Enforces `maxLines` and `maxLineLength` on text, returning truncated text and flags. */
export function applyLineLimitsOnText(
  text: string,
  maxLines: number | undefined,
  maxLineLength: number | undefined,
  countMode: WarTextAreaCountMode,
  locale = 'en',
): {
  text: string;
  linesTruncated: boolean;
  lineLengthTruncated: boolean;
} {
  if (!text || (maxLines === undefined && maxLineLength === undefined)) {
    return { text, linesTruncated: false, lineLengthTruncated: false };
  }

  const { lines, separators }: { lines: string[]; separators: string[]; } = getSplitLines(text);

  let isLinesTruncated = false;
  let isLineLengthTruncated = false;

  if (maxLines !== undefined && lines.length > maxLines) {
    lines.length = maxLines;
    separators.length = Math.max(0, maxLines - 1);
    isLinesTruncated = true;
  }

  if (maxLineLength !== undefined) {
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i]!;
      if (computeText(line, countMode, locale) > maxLineLength) {
        lines[i] = getTextByUnits(
          line,
          maxLineLength,
          countMode,
          locale,
        ).sliced;
        isLineLengthTruncated = true;
      }
    }
  }

  const rebuilt = getRebuiltText(lines, separators);

  return {
    text: rebuilt,
    linesTruncated: isLinesTruncated,
    lineLengthTruncated: isLineLengthTruncated,
  };
}

/** Splits text into its lines and their separators. */
function getSplitLines(text: string) {
  const tokens = text.split(/(\r\n|\r|\n)/);
  const lines: string[] = [];
  const separators: string[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    if (i % 2 === 0) lines.push(tokens[i] ?? '');
    else separators.push(tokens[i] ?? '');
  }
  return { lines, separators };
}

/** Joins lines and separators back into one text. */
function getRebuiltText(lines: string[], separators: string[]) {
  let rebuilt = '';
  for (let i = 0; i < lines.length; i += 1) {
    rebuilt += lines[i]!;
    if (i < separators.length) rebuilt += separators[i]!;
  }
  return rebuilt;
}

/** Checks line count and line length limits without mutating text. */
export function computeLineLimits(
  text: string,
  maxLines: number | undefined,
  maxLineLength: number | undefined,
  countMode: WarTextAreaCountMode,
  locale = 'en',
): {
  lineCount: number;
  exceededLines: boolean;
  firstOverlongLine: number | undefined;
} {
  const lines = parseLines(text);
  const lineCount = lines.length;
  const exceededLines = maxLines !== undefined && lineCount > maxLines;
  let firstOverlongLine: number | undefined;
  if (maxLineLength !== undefined) {
    for (let i = 0; i < lines.length; i += 1) {
      if (computeText(lines[i]!, countMode, locale) > maxLineLength) {
        firstOverlongLine = i + 1;
        break;
      }
    }
  }
  return { lineCount, exceededLines, firstOverlongLine };
}

/** Normalizes a host-provided blocklist array or comma-separated string. @exception default-path */
export function resolveBlocklist(
  input: readonly string[] | string | undefined,
): string[] {
  const rawList =
    typeof input === 'string'
      ? input.split(',')
      : Array.isArray(input)
        ? input
        : [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of rawList) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    const key = getFoldText(trimmed);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result;
}

function getFoldText(input: string): string {
  return input.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function isWordChar(ch: string | undefined): boolean {
  return Boolean(ch && /[\p{L}\p{N}]/u.test(ch));
}

interface FoldedCharMap {
  folded: string;
  starts: number[];
  ends: number[];
}

function createFoldedMap(text: string, locale = 'en'): FoldedCharMap {
  const graphemes = getSegmentGraphemes(text, locale);
  let folded = '';
  const starts: number[] = [];
  const ends: number[] = [];
  for (const item of graphemes) {
    const start = item.index;
    const end = start + item.segment.length;
    const clean = getFoldText(item.segment);
    for (const ch of clean) {
      folded += ch;
      starts.push(start);
      ends.push(end);
    }
  }
  return { folded, starts, ends };
}

export interface BlocklistMatch {
  term: string;
  start: number;
  end: number;
}

/** Finds blocklist matches ignoring case and accents, respecting word boundaries for word terms. */
export function getBlocklistMatches(
  text: string,
  blocklist: readonly string[],
  locale = 'en',
): BlocklistMatch[] {
  if (!text || blocklist.length === 0) return [];
  const { folded, starts, ends } = createFoldedMap(text, locale);
  if (!folded) return [];

  const entries = getFoldedBlocklistEntries(blocklist);

  const candidates: BlocklistMatch[] = [];

  for (const entry of entries) {
    const needle = entry.foldedTerm;
    const needleChars = Array.from(needle);
    const checkStartBoundary = isWordChar(needleChars[0]);
    const checkEndBoundary = isWordChar(needleChars.at(-1));

    let fromIndex = 0;
    while (fromIndex <= folded.length - needle.length) {
      const idx = folded.indexOf(needle, fromIndex);
      if (idx === -1) break;
      const endIdx = idx + needle.length;
      const validStart = !checkStartBoundary || !isWordChar(folded[idx - 1]);
      const validEnd = !checkEndBoundary || !isWordChar(folded[endIdx]);

      if (validStart && validEnd) {
        const origStart = starts[idx] ?? 0;
        const origEnd = ends[endIdx - 1] ?? origStart;
        if (origEnd > origStart) {
          candidates.push({ term: entry.term, start: origStart, end: origEnd });
        }
        if (candidates.length >= MAX_HIGHLIGHT_MATCHES) break;
      }
      fromIndex = idx + Math.max(1, needle.length);
    }
    if (candidates.length >= MAX_HIGHLIGHT_MATCHES) break;
  }

  candidates.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: BlocklistMatch[] = [];
  for (const item of candidates) {
    const prev = merged.at(-1);
    if (prev && item.start < prev.end) continue;
    merged.push(item);
  }
  return merged;
}

/** Folds the blocklist terms and orders them longest first. */
function getFoldedBlocklistEntries(blocklist: readonly string[]) {
  return blocklist
    .map((term) => ({ term, foldedTerm: getFoldText(term) }))
    .filter((entry) => entry.foldedTerm.length > 0)
    .sort((a, b) => b.foldedTerm.length - a.foldedTerm.length);
}

/** Removes matched blocklist spans from `text` cleanly. */
export function resolveBlocklistMatches(
  text: string,
  matches: readonly BlocklistMatch[],
): string {
  if (!text || matches.length === 0) return text;
  let result = '';
  let cursor = 0;
  for (const match of matches) {
    if (match.start > cursor) {
      result += text.slice(cursor, match.start);
    }
    cursor = Math.max(cursor, match.end);
  }
  if (cursor < text.length) {
    result += text.slice(cursor);
  }
  return result;
}
