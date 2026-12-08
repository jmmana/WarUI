export const DEFAULT_ROWS = 3;
export const MIN_SAFE_ROWS = 1;
export const MAX_SAFE_ROWS = 200;
export const MIN_SAFE_COLS = 1;
export const MAX_SAFE_COLS = 500;
export const KEYBOARD_RESIZE_STEP_PX = 16;
export const DEFAULT_WARN_THRESHOLD = 0.8;
export const DEFAULT_WORDS_PER_MINUTE = 200;
export const DEFAULT_DEBOUNCE_MS = 300;
const MAX_HIGHLIGHT_MATCHES = 200;

export type WarTextAreaResize = 'vertical' | 'horizontal' | 'both' | 'none';
export type WarTextAreaWrap = 'soft' | 'hard' | 'off';
export type WarTextAreaLabelPlacement = 'above' | 'inside' | 'floating';
export type WarTextAreaEventSource =
  | 'user'
  | 'programmatic'
  | 'reset'
  | 'clear'
  | 'undo'
  | 'redo'
  | 'mention'
  | 'emoji'
  | 'snippet'
  | 'find-replace'
  | 'shortcut'
  | 'paste'
  | 'drop'
  | 'typography'
  | 'dictation';
export type WarTextAreaCountMode = 'grapheme' | 'codepoint' | 'utf16' | 'byte';
export type WarTextAreaLineLimitMode = 'block' | 'flag';
export type WarTextAreaValidateOn = 'input' | 'blur' | 'submit' | 'always';
export type WarTextAreaHighlightKind =
  | 'overflow'
  | 'error'
  | 'blocklist'
  | 'find'
  | 'find-current';

export interface WarTextAreaHighlightRange {
  start: number;
  end: number;
  label?: string;
}

export interface WarTextAreaRuleResult {
  valid: boolean;
  message?: string;
  suggestion?: string;
  highlights?: readonly WarTextAreaHighlightRange[];
}

export interface WarTextAreaValidatorRule {
  id?: string;
  pattern?: string | RegExp;
  mode?: 'match' | 'forbid' | 'require';
  validate?: (
    value: string,
  ) =>
    | boolean
    | {
        valid: boolean;
        highlights?: readonly WarTextAreaHighlightRange[];
      };
  message: string;
  suggestion?: string;
}

export type WarTextAreaValidatorFn = (
  value: string,
) => WarTextAreaRuleResult | string | boolean | null | undefined;

export type WarTextAreaValidator =
  | WarTextAreaValidatorFn
  | WarTextAreaValidatorRule;

export type WarTextAreaAsyncValidator = (
  value: string,
  signal: AbortSignal,
) => Promise<WarTextAreaRuleResult | string | boolean | null | undefined>;

export interface WarTextAreaHighlightSegment {
  text: string;
  kind?: WarTextAreaHighlightKind;
}

const RESIZE_VALUES = new Set<string>([
  'vertical',
  'horizontal',
  'both',
  'none',
]);
const WRAP_VALUES = new Set<string>(['soft', 'hard', 'off']);
const LABEL_PLACEMENTS = new Set<string>(['above', 'inside', 'floating']);
const COUNT_MODE_ALIASES: Readonly<Record<string, WarTextAreaCountMode>> = {
  grapheme: 'grapheme',
  graphemes: 'grapheme',
  codepoint: 'codepoint',
  codepoints: 'codepoint',
  utf16: 'utf16',
  chars: 'utf16',
  characters: 'utf16',
  byte: 'byte',
  bytes: 'byte',
};
const VALIDATE_ON_VALUES = new Set<string>([
  'input',
  'blur',
  'submit',
  'always',
]);

const utf8Encoder = new TextEncoder();

/** Normalizes a row count into a finite positive integer within safe bounds. */
export function normalizeRows(
  value: number | undefined,
  fallback: number,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  const floored = Math.floor(value);
  if (floored < MIN_SAFE_ROWS) return MIN_SAFE_ROWS;
  if (floored > MAX_SAFE_ROWS) return MAX_SAFE_ROWS;
  return floored;
}

/** Normalizes an optional positive row limit (`minRows` / `maxRows`). */
export function normalizeOptionalRows(
  value: number | undefined,
): number | undefined {
  if (value === undefined || typeof value !== 'number' || !Number.isFinite(value))
    return undefined;
  const floored = Math.floor(value);
  if (floored < MIN_SAFE_ROWS) return MIN_SAFE_ROWS;
  if (floored > MAX_SAFE_ROWS) return MAX_SAFE_ROWS;
  return floored;
}

/** Normalizes an optional non-negative integer limit (length, lines, etc.). */
export function normalizeNonNegativeLimit(
  value: number | undefined,
): number | undefined {
  if (value === undefined || typeof value !== 'number' || !Number.isFinite(value))
    return undefined;
  const floored = Math.floor(value);
  return floored >= 0 ? floored : undefined;
}

/** Normalizes an optional positive integer limit (`maxLines`, `maxLineLength`). */
export function normalizePositiveLimit(
  value: number | undefined,
): number | undefined {
  if (value === undefined || typeof value !== 'number' || !Number.isFinite(value))
    return undefined;
  const floored = Math.floor(value);
  return floored >= 1 ? floored : undefined;
}

/** Normalizes an optional column count into safe bounds. */
export function normalizeCols(value: number | undefined): number | undefined {
  if (value === undefined || typeof value !== 'number' || !Number.isFinite(value))
    return undefined;
  const floored = Math.floor(value);
  if (floored < MIN_SAFE_COLS) return undefined;
  if (floored > MAX_SAFE_COLS) return MAX_SAFE_COLS;
  return floored;
}

/** Resolves effective visible rows respecting `rows` and `minRows`. */
export function resolveVisibleRows(
  rows: number | undefined,
  minRows: number | undefined,
): number {
  const baseRows = normalizeRows(rows, DEFAULT_ROWS);
  const floorRows = normalizeOptionalRows(minRows);
  return floorRows !== undefined ? Math.max(baseRows, floorRows) : baseRows;
}

/** Resolves effective maximum rows when auto-grow is active. */
export function resolveMaxRows(
  visibleRows: number,
  maxRows: number | undefined,
): number | undefined {
  const limit = normalizeOptionalRows(maxRows);
  if (limit === undefined) return undefined;
  return Math.max(visibleRows, limit);
}

/** Validates resize direction, defaulting to `vertical`. */
export function normalizeResize(value: string | undefined): WarTextAreaResize {
  if (value && RESIZE_VALUES.has(value)) return value as WarTextAreaResize;
  return 'vertical';
}

/** Validates wrap mode, defaulting to `soft`. */
export function normalizeWrap(value: string | undefined): WarTextAreaWrap {
  if (value && WRAP_VALUES.has(value)) return value as WarTextAreaWrap;
  return 'soft';
}

/** Normalizes counting mode, defaulting to `grapheme`. */
export function normalizeCountMode(
  value: string | undefined,
): WarTextAreaCountMode {
  if (!value) return 'grapheme';
  return COUNT_MODE_ALIASES[value.trim().toLowerCase()] ?? 'grapheme';
}

/** Normalizes line-limit mode, defaulting to `block`. */
export function normalizeLineLimitMode(
  value: string | undefined,
): WarTextAreaLineLimitMode {
  return value === 'flag' ? 'flag' : 'block';
}

/** Normalizes validation timing, defaulting to `input`. */
export function normalizeValidateOn(
  value: string | undefined,
): WarTextAreaValidateOn {
  if (value && VALIDATE_ON_VALUES.has(value)) {
    return value as WarTextAreaValidateOn;
  }
  return 'input';
}

/** Normalizes warning threshold ratio into `(0, 1]`, defaulting to `0.8`. */
export function normalizeWarnThreshold(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_WARN_THRESHOLD;
  }
  if (value > 1 && value <= 100) return value / 100;
  if (value <= 0 || value > 1) return DEFAULT_WARN_THRESHOLD;
  return value;
}

/** Resolves label placement, letting `floatingLabel` override `'above'`. */
export function resolveLabelPlacement(
  labelPlacement: string | undefined,
  floatingLabel: boolean,
): WarTextAreaLabelPlacement {
  if (floatingLabel) return 'floating';
  if (labelPlacement && LABEL_PLACEMENTS.has(labelPlacement))
    return labelPlacement as WarTextAreaLabelPlacement;
  return 'above';
}

/** Resolves a font-family token or custom CSS stack. */
export function resolveFontFamily(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === 'sans') {
    return "var(--war-text-area-font-family, var(--war-font-family, system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', 'PingFang SC', 'Hiragino Sans', 'Yu Gothic', 'Malgun Gothic', sans-serif))";
  }
  if (trimmed === 'mono' || trimmed === 'monospace') {
    return "var(--war-font-family-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace)";
  }
  if (trimmed === 'serif') {
    return 'var(--war-font-family-serif, Georgia, Cambria, Times New Roman, serif)';
  }
  return trimmed;
}

/** Resolves a line-height token or custom CSS line-height value. */
export function resolveLineHeight(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === 'normal') {
    return 'var(--war-line-height-normal, 1.5)';
  }
  if (trimmed === 'tight') return 'var(--war-line-height-tight, 1.25)';
  if (trimmed === 'relaxed') return 'var(--war-line-height-relaxed, 1.75)';
  return trimmed;
}

/** Resolves a font-size token or custom CSS font-size value. */
export function resolveFontSize(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === 'md') {
    return 'var(--war-font-size-md, 1rem)';
  }
  if (trimmed === 'sm') return 'var(--war-font-size-sm, 0.875rem)';
  if (trimmed === 'lg') return 'var(--war-font-size-lg, 1.125rem)';
  return trimmed;
}

/** Clamps a caret/selection index into `[0, length]`. */
export function clampSelectionIndex(index: number, length: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(length, Math.floor(index)));
}

/** Safely coerces a default or incoming string value; returns `undefined` if invalid. */
export function safeString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

/** Parses a CSS pixel length (e.g. `120px` or `120`) into a finite number. */
export function parseCssPixels(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const match = value.trim().match(/^(\d+(?:\.\d+)?)(?:px)?$/i);
  if (!match) return undefined;
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

/** Clamps a pixel dimension between optional min and max bounds. */
export function clampDimension(
  value: number,
  min: number | undefined,
  max: number | undefined,
): number {
  let result = value;
  if (min !== undefined) result = Math.max(min, result);
  if (max !== undefined) result = Math.min(max, result);
  return result;
}

/** Segments a string into user-perceived grapheme clusters with locale awareness. */
export function segmentGraphemes(
  text: string,
  locale = 'en',
): { segment: string; index: number }[] {
  if (!text) return [];
  const SegmenterCtor = Intl.Segmenter;
  if (typeof SegmenterCtor === 'function') {
    const segmenter = new SegmenterCtor(locale || 'en', {
      granularity: 'grapheme',
    });
    return Array.from(segmenter.segment(text), (item) => ({
      segment: item.segment,
      index: item.index,
    }));
  }
  const result: { segment: string; index: number }[] = [];
  let offset = 0;
  for (const cp of text) {
    result.push({ segment: cp, index: offset });
    offset += cp.length;
  }
  return result;
}

/** Counts text length in the specified `countMode`. */
export function countText(
  text: string,
  mode: WarTextAreaCountMode,
  locale = 'en',
): number {
  if (!text) return 0;
  switch (mode) {
    case 'grapheme':
      return segmentGraphemes(text, locale).length;
    case 'codepoint':
      return Array.from(text).length;
    case 'utf16':
      return text.length;
    case 'byte':
      return utf8Encoder.encode(text).length;
  }
}

/** Splits `text` at `maxUnits` according to `countMode` without breaking clusters or surrogates. */
export function sliceTextByUnits(
  text: string,
  maxUnits: number,
  mode: WarTextAreaCountMode,
  locale = 'en',
): { sliced: string; overflow: string; splitIndex: number } {
  if (!text || maxUnits <= 0) {
    return { sliced: '', overflow: text, splitIndex: 0 };
  }

  if (mode === 'grapheme') {
    const segments = segmentGraphemes(text, locale);
    if (segments.length <= maxUnits) {
      return { sliced: text, overflow: '', splitIndex: text.length };
    }
    const splitIndex = segments[maxUnits]!.index;
    return {
      sliced: text.slice(0, splitIndex),
      overflow: text.slice(splitIndex),
      splitIndex,
    };
  }

  if (mode === 'codepoint') {
    const cps = Array.from(text);
    if (cps.length <= maxUnits) {
      return { sliced: text, overflow: '', splitIndex: text.length };
    }
    const sliced = cps.slice(0, maxUnits).join('');
    return {
      sliced,
      overflow: text.slice(sliced.length),
      splitIndex: sliced.length,
    };
  }

  if (mode === 'utf16') {
    if (text.length <= maxUnits) {
      return { sliced: text, overflow: '', splitIndex: text.length };
    }
    let splitIndex = maxUnits;
    const prev = text.charCodeAt(splitIndex - 1);
    const next = text.charCodeAt(splitIndex);
    if (prev >= 0xd800 && prev <= 0xdbff && next >= 0xdc00 && next <= 0xdfff) {
      splitIndex -= 1;
    }
    return {
      sliced: text.slice(0, splitIndex),
      overflow: text.slice(splitIndex),
      splitIndex,
    };
  }

  // 'byte': accumulate along grapheme boundaries so multi-byte / cluster glyphs never tear.
  const segments = segmentGraphemes(text, locale);
  let byteCount = 0;
  for (const item of segments) {
    const itemBytes = utf8Encoder.encode(item.segment).length;
    if (byteCount + itemBytes > maxUnits) {
      const splitIndex = item.index;
      return {
        sliced: text.slice(0, splitIndex),
        overflow: text.slice(splitIndex),
        splitIndex,
      };
    }
    byteCount += itemBytes;
  }
  return { sliced: text, overflow: '', splitIndex: text.length };
}

/** Counts words with locale-aware segmentation, treating URLs as single words and handling CJK. */
export function countWords(text: string, locale = 'en'): number {
  if (!text.trim()) return 0;
  let urlCount = 0;
  const withoutUrls = text.replace(/(?:https?:\/\/|www\.)\S+/gi, () => {
    urlCount += 1;
    return ' ';
  });
  if (!withoutUrls.trim()) return urlCount;

  const SegmenterCtor = Intl.Segmenter;
  if (typeof SegmenterCtor === 'function') {
    const segmenter = new SegmenterCtor(locale || 'en', {
      granularity: 'word',
    });
    let segmentWords = 0;
    for (const part of segmenter.segment(withoutUrls)) {
      if (part.isWordLike) segmentWords += 1;
    }
    return urlCount + segmentWords;
  }
  return urlCount + withoutUrls.trim().split(/\s+/).filter(Boolean).length;
}

/** Splits text into logical lines; empty string has zero lines. */
export function splitLines(text: string): string[] {
  if (!text) return [];
  return text.split(/\r\n|\r|\n/);
}

/** Counts logical lines; empty string returns `0`. */
export function countLines(text: string): number {
  return text.length === 0 ? 0 : splitLines(text).length;
}

/** Estimates reading time bucket from a word count. */
export function estimateReadingTime(
  words: number,
  wordsPerMinute = DEFAULT_WORDS_PER_MINUTE,
): { bucket: 'zero' | 'under-one' | 'minutes'; minutes: number } {
  if (words <= 0) return { bucket: 'zero', minutes: 0 };
  if (words < wordsPerMinute) return { bucket: 'under-one', minutes: 1 };
  return {
    bucket: 'minutes',
    minutes: Math.max(1, Math.ceil(words / wordsPerMinute)),
  };
}

/** Enforces `maxLines` and `maxLineLength` on text, returning truncated text and flags. */
export function enforceLineLimitsOnText(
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

  const tokens = text.split(/(\r\n|\r|\n)/);
  const lines: string[] = [];
  const separators: string[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    if (i % 2 === 0) lines.push(tokens[i] ?? '');
    else separators.push(tokens[i] ?? '');
  }

  let linesTruncated = false;
  let lineLengthTruncated = false;

  if (maxLines !== undefined && lines.length > maxLines) {
    lines.length = maxLines;
    separators.length = Math.max(0, maxLines - 1);
    linesTruncated = true;
  }

  if (maxLineLength !== undefined) {
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i]!;
      if (countText(line, countMode, locale) > maxLineLength) {
        lines[i] = sliceTextByUnits(
          line,
          maxLineLength,
          countMode,
          locale,
        ).sliced;
        lineLengthTruncated = true;
      }
    }
  }

  let rebuilt = '';
  for (let i = 0; i < lines.length; i += 1) {
    rebuilt += lines[i]!;
    if (i < separators.length) rebuilt += separators[i]!;
  }

  return { text: rebuilt, linesTruncated, lineLengthTruncated };
}

/** Checks line count and line length limits without mutating text. */
export function checkLineLimits(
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
  const lines = splitLines(text);
  const lineCount = lines.length;
  const exceededLines = maxLines !== undefined && lineCount > maxLines;
  let firstOverlongLine: number | undefined;
  if (maxLineLength !== undefined) {
    for (let i = 0; i < lines.length; i += 1) {
      if (countText(lines[i]!, countMode, locale) > maxLineLength) {
        firstOverlongLine = i + 1;
        break;
      }
    }
  }
  return { lineCount, exceededLines, firstOverlongLine };
}

/** Normalizes a host-provided blocklist array or comma-separated string. */
export function normalizeBlocklist(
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
    const key = foldText(trimmed);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result;
}

function foldText(input: string): string {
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

function buildFoldedMap(text: string, locale = 'en'): FoldedCharMap {
  const graphemes = segmentGraphemes(text, locale);
  let folded = '';
  const starts: number[] = [];
  const ends: number[] = [];
  for (const item of graphemes) {
    const start = item.index;
    const end = start + item.segment.length;
    const clean = foldText(item.segment);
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
export function findBlocklistMatches(
  text: string,
  blocklist: readonly string[],
  locale = 'en',
): BlocklistMatch[] {
  if (!text || blocklist.length === 0) return [];
  const { folded, starts, ends } = buildFoldedMap(text, locale);
  if (!folded) return [];

  const entries = blocklist
    .map((term) => ({ term, foldedTerm: foldText(term) }))
    .filter((entry) => entry.foldedTerm.length > 0)
    .sort((a, b) => b.foldedTerm.length - a.foldedTerm.length);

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

/** Removes matched blocklist spans from `text` cleanly. */
export function sanitizeBlocklistMatches(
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

function compileRegex(
  source: string | RegExp,
  flags: string,
): RegExp | undefined {
  try {
    if (source instanceof RegExp) {
      const combinedFlags = Array.from(
        new Set(`${source.flags}${flags}`.replace(/[^dgimsuvy]/g, '').split('')),
      ).join('');
      return new RegExp(source.source, combinedFlags);
    }
    return new RegExp(source, flags);
  } catch {
    return undefined;
  }
}

function collectRegexMatches(
  text: string,
  regex: RegExp,
): WarTextAreaHighlightRange[] {
  const ranges: WarTextAreaHighlightRange[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    if (end > start) {
      ranges.push({ start, end });
    }
    if (match[0].length === 0) {
      regex.lastIndex += 1;
    }
    if (ranges.length >= MAX_HIGHLIGHT_MATCHES) break;
  }
  return ranges;
}

/** Evaluates declarative or functional rules against `value`. */
export function evaluateValidatorList(
  value: string,
  rules: readonly WarTextAreaValidator[],
  fallbackMessage: string,
): {
  messages: string[];
  suggestions: string[];
  highlights: WarTextAreaHighlightRange[];
} {
  const messages: string[] = [];
  const suggestions: string[] = [];
  const highlights: WarTextAreaHighlightRange[] = [];

  for (const rule of rules) {
    if (typeof rule === 'function') {
      const outcome = rule(value);
      if (outcome === true || outcome === null || outcome === undefined) {
        continue;
      }
      if (outcome === false) {
        messages.push(fallbackMessage);
        continue;
      }
      if (typeof outcome === 'string') {
        if (outcome.trim()) messages.push(outcome);
        continue;
      }
      if (!outcome.valid) {
        messages.push(outcome.message || fallbackMessage);
        if (outcome.suggestion) suggestions.push(outcome.suggestion);
        if (outcome.highlights) highlights.push(...outcome.highlights);
      }
      continue;
    }

    if (!rule || typeof rule !== 'object') continue;

    if (typeof rule.validate === 'function') {
      const outcome = rule.validate(value);
      if (outcome === true) continue;
      if (outcome === false) {
        messages.push(rule.message || fallbackMessage);
        if (rule.suggestion) suggestions.push(rule.suggestion);
        continue;
      }
      if (!outcome.valid) {
        messages.push(rule.message || fallbackMessage);
        if (rule.suggestion) suggestions.push(rule.suggestion);
        if (outcome.highlights) highlights.push(...outcome.highlights);
      }
      continue;
    }

    if (rule.pattern !== undefined) {
      const mode = rule.mode ?? 'match';
      if (mode === 'forbid') {
        const regex = compileRegex(rule.pattern, 'gu');
        if (!regex) continue;
        const matches = collectRegexMatches(value, regex);
        if (matches.length > 0) {
          messages.push(rule.message || fallbackMessage);
          if (rule.suggestion) suggestions.push(rule.suggestion);
          highlights.push(...matches);
        }
      } else if (mode === 'require') {
        const regex = compileRegex(rule.pattern, 'u');
        if (!regex) continue;
        if (!regex.test(value)) {
          messages.push(rule.message || fallbackMessage);
          if (rule.suggestion) suggestions.push(rule.suggestion);
        }
      } else {
        if (!value) continue;
        const source =
          rule.pattern instanceof RegExp ? rule.pattern.source : rule.pattern;
        const regex = compileRegex(`^(?:${source})$`, 'su');
        if (regex && !regex.test(value)) {
          messages.push(rule.message || fallbackMessage);
          if (rule.suggestion) suggestions.push(rule.suggestion);
        }
      }
    }
  }

  return { messages, suggestions, highlights };
}

/** Tests the `pattern` attribute against `value` (empty string is valid unless `required`). */
export function testPatternAttribute(value: string, pattern: string): boolean {
  if (!pattern || !value) return true;
  const regex = compileRegex(`^(?:${pattern})$`, 'su');
  if (!regex) return true;
  return regex.test(value);
}

/** Merges potentially overlapping highlight spans into ordered non-overlapping segments. */
export function buildHighlightSegments(
  text: string,
  spans: readonly { start: number; end: number; kind: WarTextAreaHighlightKind }[],
): WarTextAreaHighlightSegment[] {
  if (!text) return [];
  const clean = spans
    .map((span) => ({
      start: clampSelectionIndex(span.start, text.length),
      end: clampSelectionIndex(span.end, text.length),
      kind: span.kind,
    }))
    .filter((span) => span.end > span.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);

  if (clean.length === 0) return [{ text }];

  const segments: WarTextAreaHighlightSegment[] = [];
  let cursor = 0;
  for (const span of clean) {
    const start = Math.max(cursor, span.start);
    if (start >= span.end) continue;
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start) });
    }
    segments.push({ text: text.slice(start, span.end), kind: span.kind });
    cursor = span.end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }
  return segments;
}
