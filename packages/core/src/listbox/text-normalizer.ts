import { isDevelopment } from './dev.js';

/** A custom normalization step applied identically to the query and to item text. */
export type Normalizer = (text: string) => string;

export interface NormalizeOptions {
  /** Default `false`: matching ignores case using full Unicode case folding (`ß` folds to `ss`). */
  caseSensitive?: boolean;
  /** Folds diacritics with Unicode NFD normalization. */
  ignoreDiacritics?: boolean;
  /** Folds full-width ASCII and half-width katakana (with voiced marks) to their standard forms. */
  ignoreWidth?: boolean;
  /** Remove leading and trailing whitespace. Default `true`. */
  trim?: boolean;
  /** Collapse runs of whitespace into one space. Default `true`. */
  collapseWhitespace?: boolean;
  /** Locale for case mapping. Invalid locales fall back to `en` with a warning. */
  locale?: string;
  /** Extra steps, run before or after the built-in folding. */
  normalizer?: Normalizer | readonly Normalizer[];
  normalizerPosition?: 'before' | 'after';
}

/** Normalized text plus, for every normalized UTF-16 unit, the original range it came from. */
export interface NormalizedText {
  text: string;
  starts: number[];
  ends: number[];
  /**
   * `true` when positions map back to the original text. A custom normalizer that changes the
   * text length makes this `false`: highlighting ranges are then unavailable (degraded).
   */
  exact: boolean;
}

const WHITESPACE = /^\p{White_Space}$/u;
const MARK = /^\p{M}$/u;

function isWidthChar(code: number): boolean {
  return (
    code === 0x3000 ||
    (code >= 0xff01 && code <= 0xff5e) ||
    (code >= 0xff61 && code <= 0xff9f)
  );
}

/** Half-width voiced and semi-voiced sound marks attach to the preceding katakana. */
function isHalfWidthMark(code: number): boolean {
  return code === 0xff9e || code === 0xff9f;
}

/**
 * Returns a valid BCP 47 locale. The document `lang` is the default; an invalid value falls back
 * to `en` and reports a development warning.
 */
export function resolveMatchLocale(
  locale?: string,
  warn?: (message: string) => void,
): string {
  const fromDocument = (
    globalThis as { document?: { documentElement?: { lang?: string } } }
  ).document?.documentElement?.lang;
  const wanted = locale ?? (fromDocument ? fromDocument : 'en');
  try {
    return Intl.getCanonicalLocales(wanted)[0] ?? 'en';
  } catch {
    if (isDevelopment()) {
      (warn ?? ((m: string) => console.warn(`[warui] ${m}`)))(
        `Invalid locale "${wanted}"; falling back to "en".`,
      );
    }
    return 'en';
  }
}

function pipeline(
  normalizer: Normalizer | readonly Normalizer[] | undefined,
): readonly Normalizer[] {
  if (!normalizer) return [];
  return typeof normalizer === 'function' ? [normalizer] : normalizer;
}

function runPipeline(text: string, steps: readonly Normalizer[]): string {
  return steps.reduce((value, step) => step(value), text);
}

function foldCluster(
  cluster: string,
  options: NormalizeOptions,
  locale: string,
): string {
  let result = cluster;
  if (options.ignoreWidth) {
    const codes = Array.from(result, (c) => c.codePointAt(0) ?? 0);
    if (
      codes.every((c) => isWidthChar(c) || MARK.test(String.fromCodePoint(c)))
    ) {
      result = result.normalize('NFKC');
    }
  }
  result = options.ignoreDiacritics
    ? result.normalize('NFD').replace(/\p{M}+/gu, '')
    : result.normalize('NFC');
  if (!options.caseSensitive) {
    // Upper then lower is full case folding: 'ß' -> 'SS' -> 'ss'.
    result = result.toLocaleUpperCase(locale).toLocaleLowerCase(locale);
  }
  return result;
}

/**
 * Normalizes text for matching while remembering where every normalized character came from, so
 * match ranges can be mapped back to the original text for highlighting.
 */
export function normalizeText(
  text: string,
  options: NormalizeOptions = {},
  locale = 'en',
): NormalizedText {
  const steps = pipeline(options.normalizer);
  const before = options.normalizerPosition === 'before';
  let source = text;
  let exact = true;
  if (before && steps.length > 0) {
    source = runPipeline(text, steps);
    exact = source.length === text.length;
  }
  const clusters: { value: string; start: number; end: number }[] = [];
  let offset = 0;
  for (const char of source) {
    const code = char.codePointAt(0) ?? 0;
    const previous = clusters[clusters.length - 1];
    if (previous && (MARK.test(char) || isHalfWidthMark(code))) {
      previous.value += char;
      previous.end = offset + char.length;
    } else {
      clusters.push({ value: char, start: offset, end: offset + char.length });
    }
    offset += char.length;
  }
  const collapse = options.collapseWhitespace !== false;
  let out = '';
  const starts: number[] = [];
  const ends: number[] = [];
  for (const cluster of clusters) {
    if (WHITESPACE.test(cluster.value)) {
      if (collapse && out.endsWith(' ') && ends.length > 0) {
        ends[ends.length - 1] = cluster.end;
        continue;
      }
      out += ' ';
      starts.push(cluster.start);
      ends.push(cluster.end);
      continue;
    }
    const folded = foldCluster(cluster.value, options, locale);
    for (let i = 0; i < folded.length; i++) {
      starts.push(cluster.start);
      ends.push(cluster.end);
    }
    out += folded;
  }
  if (options.trim !== false) {
    let lead = 0;
    while (lead < out.length && out[lead] === ' ') lead++;
    let tail = out.length;
    while (tail > lead && out[tail - 1] === ' ') tail--;
    out = out.slice(lead, tail);
    starts.splice(tail);
    ends.splice(tail);
    starts.splice(0, lead);
    ends.splice(0, lead);
  }
  if (!before && steps.length > 0) {
    const after = runPipeline(out, steps);
    if (after.length !== out.length) exact = false;
    out = after;
  }
  // If a custom step changed lengths the arrays no longer line up with the text.
  if (!exact) return { text: out, starts: [], ends: [], exact: false };
  return { text: out, starts, ends, exact };
}

/** Maps a `[start, end)` range of normalized text back to the original text, if possible. */
export function mapRange(
  normalized: NormalizedText,
  start: number,
  end: number,
): [number, number] | undefined {
  if (!normalized.exact || end <= start) return undefined;
  const from = normalized.starts[start];
  const to = normalized.ends[end - 1];
  return from === undefined || to === undefined ? undefined : [from, to];
}

/** Number of user-perceived characters (grapheme clusters) in the text. */
export function graphemeLength(text: string): number {
  const Segmenter = (
    Intl as unknown as {
      Segmenter?: new (
        locale?: string,
        options?: { granularity: 'grapheme' },
      ) => { segment(text: string): Iterable<unknown> };
    }
  ).Segmenter;
  if (!Segmenter) return Array.from(text).length;
  let count = 0;
  for (const _ of new Segmenter(undefined, { granularity: 'grapheme' }).segment(
    text,
  )) {
    void _;
    count++;
  }
  return count;
}
