import { MATCH_SCORES, Matcher, type MatcherConfig, type TextMatch } from './matcher.js';
import type { OptionItem, OptionModel } from './options.js';
import { mapRange, type NormalizedText } from './text-normalizer.js';

export type SearchStrategy =
  | 'substring'
  | 'tokens'
  | 'wordStart'
  | 'fuzzy'
  | 'exact'
  | 'wordBoundary'
  | 'acronym';

/** Default word separators of the `wordBoundary` and `acronym` strategies. */
export const DEFAULT_WORD_SEPARATORS = ' -_./:';

/** Score of a `wordBoundary` match that is not a prefix (between prefix and contains). */
export const WORD_BOUNDARY_SCORE = 60;

/** Score of an `acronym` match. */
export const ACRONYM_SCORE = 50;

export interface SearchEngineConfig<T> extends MatcherConfig {
  strategy?: SearchStrategy;
  /** For `tokens` and `wordStart`: every token must match (`all`, default) or any (`any`). */
  tokenMode?: 'all' | 'any';
  /** Weight per search field, in the order of `OptionModel.searchTexts`. Default 1 for all. */
  fieldWeights?: readonly number[];
  /** Fuzzy: maximum edit distance. Default `floor(queryLength / 4)`, at most 2. */
  maxDistance?: number;
  /** Fuzzy: minimum score (0-100) to keep a match. Default 0. */
  fuzzyThreshold?: number;
  /**
   * `wordBoundary` and `acronym`: characters that separate words. A custom value replaces the
   * default set (`' -_./:'`); it does not extend it.
   */
  wordSeparators?: string;
  /**
   * `wordBoundary` and `acronym`: start a new word at lower-to-upper case changes (`saveFile`),
   * before the last capital of a capital run (`HTTPServer`), after a letter before a digit
   * (`v2`) and from a digit to a capital (`2Config`). Default `true`. Camel case is read from the
   * original text, so it works with case folding; a custom normalizer that changes the text
   * length forces the folded text to be used.
   */
  splitCamelCase?: boolean;
  /**
   * `acronym`: `false` (default) requires the query to equal a prefix of the initials; `true`
   * accepts any contiguous run of initials.
   */
  acronymAllowPartial?: boolean;
  /** Order results by relevance (default `true`). Ties keep source order. */
  rank?: boolean;
  /** Replaces the relevance order. Receives matches; must be a consistent comparator. */
  sortComparer?: (a: SearchHit<T>, b: SearchHit<T>) => number;
  /** Groups results; groups appear in order of their best-ranked option. */
  groupBy?: (item: T) => string;
  /** Called before filtering. Return `false` to cancel. Not called below the minimum length. */
  onFilterStart?: (detail: { query: string }) => boolean | void;
  onFilterComplete?: (detail: FilterCompleteDetail) => void;
}

export interface SearchHit<T> {
  option: OptionItem<T>;
  score: number;
  /** Ranges in the ORIGINAL text of the best matching field. */
  ranges: [number, number][];
  /** Index (in `searchTexts`) of the best matching field. */
  field: number;
  degradedRanges?: boolean;
}

export interface FilterCompleteDetail {
  query: string;
  count: number;
  totalMatches: number;
  durationMs: number;
}

export interface SearchGroup<T> {
  label: string;
  hits: SearchHit<T>[];
}

export interface SearchOutcome<T> {
  hits: SearchHit<T>[];
  groups?: SearchGroup<T>[];
  /** The query was shorter than the minimum: nothing was filtered and no events fired. */
  belowMinimum: boolean;
  /** `onFilterStart` returned `false`. */
  canceled: boolean;
  totalMatches: number;
}

/** Smallest edit distance between `needle` and any substring of `text` (Sellers). */
export function approximateDistance(needle: string, text: string): number {
  const n = needle.length;
  if (n === 0) return 0;
  let previous = Array.from({ length: n + 1 }, (_, i) => i);
  let best = n;
  for (let j = 1; j <= text.length; j++) {
    const current = [0];
    for (let i = 1; i <= n; i++) {
      const cost = needle[i - 1] === text[j - 1] ? 0 : 1;
      current[i] = Math.min(
        (previous[i] ?? 0) + 1,
        (current[i - 1] ?? 0) + 1,
        (previous[i - 1] ?? 0) + cost,
      );
    }
    best = Math.min(best, current[n] ?? n);
    previous = current;
  }
  return best;
}

function words(text: string): string[] {
  return text.split(/[^\p{L}\p{N}]+/u).filter((w) => w !== '');
}

function isUpper(c: string | undefined): boolean {
  return c !== undefined && c !== c.toLowerCase() && c === c.toUpperCase();
}

function isLower(c: string | undefined): boolean {
  return c !== undefined && c !== c.toUpperCase() && c === c.toLowerCase();
}

function isDigit(c: string | undefined): boolean {
  return c !== undefined && /^\p{Nd}$/u.test(c);
}

/**
 * For every UTF-16 unit of `source`, whether a word starts there. A word starts at the first
 * non-separator unit of the text and after every separator; with `camel`, also at the camelCase,
 * capital-run and letter/digit transitions described on `splitCamelCase`.
 */
export function computeWordStarts(
  source: string,
  separators: string,
  camel: boolean,
): boolean[] {
  const flags: boolean[] = [];
  for (let i = 0; i < source.length; i++) {
    const ch = source[i] ?? '';
    if (separators.includes(ch)) {
      flags.push(false);
      continue;
    }
    const prev = i > 0 ? source[i - 1] : undefined;
    const next = source[i + 1];
    let start = prev === undefined || separators.includes(prev);
    if (!start && camel) {
      start =
        (isUpper(ch) && isLower(prev)) ||
        (isUpper(ch) && isUpper(prev) && isLower(next)) ||
        (isDigit(ch) && (isUpper(prev) || isLower(prev))) ||
        (isUpper(ch) && isDigit(prev));
    }
    flags.push(start);
  }
  return flags;
}

function textMatch(
  item: NormalizedText,
  ranges: [number, number][],
  kind: TextMatch['kind'],
  score: number,
): TextMatch {
  const match: TextMatch = { score, kind, ranges };
  if (!item.exact) match.degradedRanges = true;
  return match;
}

/**
 * Filters and ranks options for a query. Strategies: plain substring, multi-token, word-start,
 * fuzzy, exact, word-boundary and acronym; all share the same normalization, field weights and
 * ranking.
 */
export class SearchEngine<T> {
  readonly matcher: Matcher;
  private config: SearchEngineConfig<T>;

  constructor(
    private readonly model: OptionModel<T>,
    config: SearchEngineConfig<T> = {},
  ) {
    this.config = config;
    this.matcher = new Matcher(config);
  }

  update(config: Partial<SearchEngineConfig<T>>): void {
    this.config = { ...this.config, ...config };
    this.matcher.update(config);
  }

  search(query: string): SearchOutcome<T> {
    const empty = (flags: Partial<SearchOutcome<T>>): SearchOutcome<T> => ({
      hits: [],
      belowMinimum: false,
      canceled: false,
      totalMatches: 0,
      ...flags,
    });
    if (this.matcher.isBelowMinimum(query))
      return empty({ belowMinimum: true });
    if (this.config.onFilterStart?.({ query }) === false) {
      return empty({ canceled: true });
    }
    const started = performance.now();
    const needle = this.matcher.normalizeQuery(query);
    let hits: SearchHit<T>[] = [];
    for (const option of this.model.options) {
      const hit = this.matchOption(needle, option);
      if (hit) hits.push(hit);
    }
    if (this.config.sortComparer) {
      hits = stableSort(hits, this.config.sortComparer);
    } else if (this.config.rank !== false && needle !== '') {
      hits = stableSort(hits, (a, b) => b.score - a.score);
    }
    const outcome: SearchOutcome<T> = {
      hits,
      belowMinimum: false,
      canceled: false,
      totalMatches: hits.length,
    };
    if (this.config.groupBy)
      outcome.groups = this.group(hits, this.config.groupBy);
    this.config.onFilterComplete?.({
      query,
      count: hits.length,
      totalMatches: hits.length,
      durationMs: performance.now() - started,
    });
    return outcome;
  }

  private group(
    hits: readonly SearchHit<T>[],
    groupBy: (item: T) => string,
  ): SearchGroup<T>[] {
    const map = new Map<string, SearchGroup<T>>();
    for (const hit of hits) {
      const label = groupBy(hit.option.item);
      let group = map.get(label);
      if (!group) {
        group = { label, hits: [] };
        map.set(label, group);
      }
      group.hits.push(hit);
    }
    return [...map.values()];
  }

  private matchOption(
    needle: string,
    option: OptionItem<T>,
  ): SearchHit<T> | null {
    const weights = this.config.fieldWeights;
    let best: SearchHit<T> | null = null;
    this.model.searchTexts(option).forEach((text, field) => {
      const match = this.matchField(needle, text);
      if (!match) return;
      const score = match.score * (weights?.[field] ?? 1);
      if (!best || score > best.score) {
        best = { option, score, ranges: match.ranges, field };
        if (match.degradedRanges) best.degradedRanges = true;
      }
    });
    return best;
  }

  private matchField(needle: string, text: string): TextMatch | null {
    const strategy = this.config.strategy ?? 'substring';
    if (needle === '' || strategy === 'substring') {
      return this.matcher.matchNormalized(needle, text);
    }
    if (strategy === 'fuzzy') return this.fuzzy(needle, text);
    if (strategy === 'exact') return this.exact(needle, text);
    if (strategy === 'wordBoundary') return this.wordBoundary(needle, text);
    if (strategy === 'acronym') return this.acronym(needle, text);
    return this.tokens(needle, text, strategy === 'wordStart');
  }

  /** The folded query must equal the whole folded text. */
  private exact(needle: string, text: string): TextMatch | null {
    if (this.matcher.normalizeItem(text).text !== needle) return null;
    return this.matcher.matchNormalized(needle, text);
  }

  /**
   * Word starts of the normalized text. Camel case is detected on the original text and mapped
   * through the normalization, because case folding would erase it.
   */
  private wordStartFlags(text: string, item: NormalizedText): boolean[] {
    const separators = this.config.wordSeparators ?? DEFAULT_WORD_SEPARATORS;
    const camel = this.config.splitCamelCase !== false;
    if (!item.exact) return computeWordStarts(item.text, separators, camel);
    const original = computeWordStarts(text, separators, camel);
    const flags: boolean[] = [];
    for (let i = 0; i < item.text.length; i++) {
      const start = item.starts[i];
      flags.push(
        start !== undefined &&
          original[start] === true &&
          (i === 0 || item.starts[i - 1] !== start),
      );
    }
    return flags;
  }

  /** The query must start at a word start of the text. */
  private wordBoundary(needle: string, text: string): TextMatch | null {
    const item = this.matcher.normalizeItem(text);
    const haystack = item.text;
    const flags = this.wordStartFlags(text, item);
    let index = haystack.indexOf(needle);
    while (index >= 0 && !flags[index]) {
      index = haystack.indexOf(needle, index + 1);
    }
    if (index < 0) return null;
    const kind: TextMatch['kind'] =
      haystack === needle ? 'exact' : index === 0 ? 'prefix' : 'contains';
    const score = kind === 'contains' ? WORD_BOUNDARY_SCORE : MATCH_SCORES[kind];
    const mapped = mapRange(item, index, index + needle.length);
    return textMatch(item, mapped ? [mapped] : [], kind, score);
  }

  /** The query must equal a prefix (or, when allowed, a contiguous run) of the word initials. */
  private acronym(needle: string, text: string): TextMatch | null {
    const item = this.matcher.normalizeItem(text);
    const haystack = item.text;
    const flags = this.wordStartFlags(text, item);
    const initials: { char: string; pos: number }[] = [];
    for (let i = 0; i < haystack.length; ) {
      const char = String.fromCodePoint(haystack.codePointAt(i) ?? 0);
      if (flags[i]) initials.push({ char, pos: i });
      i += char.length;
    }
    const query = Array.from(needle);
    if (query.length > initials.length) return null;
    const last =
      this.config.acronymAllowPartial === true
        ? initials.length - query.length
        : 0;
    for (let start = 0; start <= last; start++) {
      if (!query.every((c, k) => initials[start + k]?.char === c)) continue;
      const ranges: [number, number][] = [];
      query.forEach((c, k) => {
        const pos = initials[start + k]?.pos ?? 0;
        const mapped = mapRange(item, pos, pos + c.length);
        if (mapped) ranges.push(mapped);
      });
      return textMatch(
        item,
        ranges,
        start === 0 ? 'prefix' : 'contains',
        ACRONYM_SCORE,
      );
    }
    return null;
  }

  private tokens(
    needle: string,
    text: string,
    wordStart: boolean,
  ): TextMatch | null {
    const parts = needle.split(' ').filter((t) => t !== '');
    const normalized = this.matcher.normalizeItem(text).text;
    const itemWords = wordStart ? words(normalized) : [];
    let matched = 0;
    let score = 0;
    for (const part of parts) {
      const ok = wordStart
        ? itemWords.some((w) => w.startsWith(part))
        : normalized.includes(part);
      if (ok) {
        matched++;
        score += wordStart && itemWords[0]?.startsWith(part) ? 70 : 50;
      }
    }
    const needed = this.config.tokenMode === 'any' ? 1 : parts.length;
    if (matched < needed) return null;
    const whole = this.matcher.matchNormalized(needle, text);
    return {
      score: Math.max(score / parts.length, whole?.score ?? 0),
      kind: whole?.kind ?? 'contains',
      ranges: whole?.ranges ?? [],
      ...(whole?.degradedRanges ? { degradedRanges: true } : {}),
    };
  }

  private fuzzy(needle: string, text: string): TextMatch | null {
    const exact = this.matcher.matchNormalized(needle, text);
    if (exact) return exact;
    const max =
      this.config.maxDistance ?? Math.min(2, Math.floor(needle.length / 4));
    const normalized = this.matcher.normalizeItem(text).text;
    const distance = approximateDistance(needle, normalized);
    if (distance > max) return null;
    const score = Math.round(35 * (1 - distance / (needle.length + 1)));
    if (score < (this.config.fuzzyThreshold ?? 0)) return null;
    return { score, kind: 'contains', ranges: [] };
  }
}

function stableSort<T>(items: T[], compare: (a: T, b: T) => number): T[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => compare(a.item, b.item) || a.index - b.index)
    .map((entry) => entry.item);
}