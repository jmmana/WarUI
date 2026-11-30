import { LruCache } from './result-cache.js';
import {
  graphemeLength,
  mapRange,
  normalizeText,
  resolveMatchLocale,
  type NormalizedText,
  type NormalizeOptions,
} from './text-normalizer.js';

export type MatcherMode = 'contains' | 'startsWith';

/** From best to worst: `exact`, `prefix`, `contains`. */
export type MatchKind = 'exact' | 'prefix' | 'contains';

/** Scores per tier. Higher is better; ties keep the source order. */
export const MATCH_SCORES: Readonly<Record<MatchKind, number>> = {
  exact: 100,
  prefix: 80,
  contains: 40,
};

export interface MatcherConfig extends NormalizeOptions {
  matchMode?: MatcherMode;
  /** Queries shorter than this (in grapheme clusters, after trimming) do not filter. Default 0. */
  minQueryLength?: number;
  minLengthHint?: string;
  /** Receives development warnings. */
  onWarn?: (message: string) => void;
}

export interface TextMatch {
  score: number;
  kind: MatchKind;
  /** `[start, end)` ranges in the ORIGINAL text. Empty when degraded or the query is empty. */
  ranges: [number, number][];
  /** A custom normalizer changed the text length, so ranges could not be mapped back. */
  degradedRanges?: boolean;
}

/**
 * Matches a query against text with configurable normalization. Item text is normalized once and
 * cached; changing the configuration or calling {@link clearCache} invalidates the cache.
 */
export class Matcher {
  private config: MatcherConfig;
  private locale: string;
  private cache = new LruCache<NormalizedText>({ maxEntries: 50_000 });

  constructor(config: MatcherConfig = {}) {
    this.config = config;
    this.locale = resolveMatchLocale(config.locale, config.onWarn);
  }

  /** Changes the configuration and drops cached item text. */
  update(config: Partial<MatcherConfig>): void {
    this.config = { ...this.config, ...config };
    this.locale = resolveMatchLocale(this.config.locale, this.config.onWarn);
    this.cache.clear();
  }

  clearCache(): void {
    this.cache.clear();
  }

  get minLengthHint(): string {
    return this.config.minLengthHint ?? '';
  }

  /** Length of the query in grapheme clusters after trimming. */
  queryLength(query: string): number {
    return graphemeLength(query.trim());
  }

  /** True when the query is too short to filter: no filtering and no filter events happen. */
  isBelowMinimum(query: string): boolean {
    return this.queryLength(query) < (this.config.minQueryLength ?? 0);
  }

  /** Normalizes the query exactly as item text is normalized. */
  normalizeQuery(query: string): string {
    return normalizeText(query, this.config, this.locale).text;
  }

  /** Normalizes item text, using the cache. */
  normalizeItem(text: string): NormalizedText {
    let normalized = this.cache.get(text);
    if (!normalized) {
      normalized = normalizeText(text, this.config, this.locale);
      this.cache.set(text, normalized);
    }
    return normalized;
  }

  /** Matches one text. An empty query matches everything and applies no filter. */
  matchText(query: string, text: string): TextMatch | null {
    const needle = this.normalizeQuery(query);
    return this.matchNormalized(needle, text);
  }

  /** Same as {@link matchText} with an already normalized query (for loops over many items). */
  matchNormalized(needle: string, text: string): TextMatch | null {
    if (needle === '') return { score: 0, kind: 'contains', ranges: [] };
    const item = this.normalizeItem(text);
    const haystack = item.text;
    const index =
      this.config.matchMode === 'startsWith'
        ? haystack.startsWith(needle)
          ? 0
          : -1
        : haystack.indexOf(needle);
    if (index < 0) return null;
    const kind: MatchKind =
      haystack === needle ? 'exact' : index === 0 ? 'prefix' : 'contains';
    const mapped = mapRange(item, index, index + needle.length);
    const match: TextMatch = {
      score: MATCH_SCORES[kind],
      kind,
      ranges: mapped ? [mapped] : [],
    };
    if (!item.exact) match.degradedRanges = true;
    return match;
  }
}
