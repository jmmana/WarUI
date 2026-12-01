import { fuzzyMatch } from './fuzzy-match.js';
import { mapRanges, mergeRanges, type TextRange } from './highlight.js';
import { Matcher, type MatcherConfig, type TextMatch } from './matcher.js';
import type { OptionItem, OptionModel } from './options.js';
import { mapRange } from './text-normalizer.js';

export type SearchStrategy = 'substring' | 'tokens' | 'wordStart' | 'fuzzy';

export interface SearchEngineConfig<T> extends MatcherConfig {
  strategy?: SearchStrategy;
  /** For `tokens` and `wordStart`: every token must match (`all`, default) or any (`any`). */
  tokenMode?: 'all' | 'any';
  /** Weight per search field, in the order of `OptionModel.searchTexts`. Default 1 for all. */
  fieldWeights?: readonly number[];
  /** Fuzzy: maximum edit distance. Default `floor(queryLength / 4)`, at most 2. */
  maxDistance?: number;
  /** Fuzzy: minimum score to keep a match. Default 0. */
  fuzzyThreshold?: number;
  /**
   * Fuzzy: maximum typos of the in-order fuzzy matcher (default 1 when that matcher is active).
   * Setting this, `fuzzyContiguityBonus` or `fuzzyWordStartBonus` switches `strategy: 'fuzzy'`
   * from the legacy edit-distance matcher to the scored in-order matcher; `maxDistance` is then
   * not used.
   */
  fuzzyMaxTypos?: number;
  /** Fuzzy: bonus per matched character adjacent to the previous one. Default 8. */
  fuzzyContiguityBonus?: number;
  /** Fuzzy: bonus per matched character at the start of a word. Default 10. */
  fuzzyWordStartBonus?: number;
  /** Fuzzy: queries shorter than this get no typo tolerance. Default 3. */
  fuzzyTypoMinQueryLength?: number;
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
  /**
   * Matched ranges per field index (every field that matched). Each list is sorted,
   * non-overlapping, merged `[start, end)` pairs in the ORIGINAL text of that field.
   */
  matchRanges: Record<number, [number, number][]>;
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

/** Index of the first word that starts with `part`, or -1. */
function wordStartIndex(text: string, part: string): number {
  for (const word of text.matchAll(/[\p{L}\p{N}]+/gu)) {
    if (word[0].startsWith(part)) return word.index ?? -1;
  }
  return -1;
}

/**
 * Filters and ranks options for a query. Strategies: plain substring, multi-token, word-start
 * and fuzzy; all share the same normalization, field weights and ranking.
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
    const texts = this.model.searchTexts(option);
    const matchRanges: Record<number, [number, number][]> = {};
    let best: SearchHit<T> | null = null;
    for (let field = 0; field < texts.length; field++) {
      const match = this.matchField(needle, texts[field] ?? '');
      if (!match) continue;
      matchRanges[field] = match.ranges;
      const score = match.score * (weights?.[field] ?? 1);
      if (!best || score > best.score) {
        best = { option, score, ranges: match.ranges, field, matchRanges };
        if (match.degradedRanges) best.degradedRanges = true;
      }
    }
    return best;
  }

  private matchField(needle: string, text: string): TextMatch | null {
    const strategy = this.config.strategy ?? 'substring';
    if (needle === '' || strategy === 'substring') {
      return this.matcher.matchNormalized(needle, text);
    }
    if (strategy === 'fuzzy') return this.fuzzy(needle, text);
    return this.tokens(needle, text, strategy === 'wordStart');
  }

  private tokens(
    needle: string,
    text: string,
    wordStart: boolean,
  ): TextMatch | null {
    const parts = needle.split(' ').filter((t) => t !== '');
    const item = this.matcher.normalizeItem(text);
    const normalized = item.text;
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
    let ranges: TextRange[] = whole?.ranges ?? [];
    if (!whole) {
      const found: TextRange[] = [];
      for (const part of parts) {
        const at = wordStart
          ? wordStartIndex(normalized, part)
          : normalized.indexOf(part);
        const mapped =
          at < 0 ? undefined : mapRange(item, at, at + part.length);
        if (mapped) found.push(mapped);
      }
      ranges = mergeRanges(found);
    }
    const degraded = whole?.degradedRanges === true || !item.exact;
    return {
      score: Math.max(score / parts.length, whole?.score ?? 0),
      kind: whole?.kind ?? 'contains',
      ranges,
      ...(degraded ? { degradedRanges: true } : {}),
    };
  }

  private usesScoredFuzzy(): boolean {
    const c = this.config;
    return (
      c.fuzzyMaxTypos !== undefined ||
      c.fuzzyContiguityBonus !== undefined ||
      c.fuzzyWordStartBonus !== undefined
    );
  }

  private scoredFuzzy(needle: string, text: string): TextMatch | null {
    const c = this.config;
    const item = this.matcher.normalizeItem(text);
    const found = fuzzyMatch(needle, item.text, {
      maxTypos: c.fuzzyMaxTypos,
      contiguityBonus: c.fuzzyContiguityBonus,
      wordStartBonus: c.fuzzyWordStartBonus,
      minTypoQueryLength: c.fuzzyTypoMinQueryLength,
    });
    if (!found || found.score < (c.fuzzyThreshold ?? 0)) return null;
    const match: TextMatch = {
      score: found.score,
      kind: item.text === needle ? 'exact' : 'contains',
      ranges: mapRanges(item, found.ranges),
    };
    if (!item.exact) match.degradedRanges = true;
    return match;
  }

  private fuzzy(needle: string, text: string): TextMatch | null {
    if (this.usesScoredFuzzy()) return this.scoredFuzzy(needle, text);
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