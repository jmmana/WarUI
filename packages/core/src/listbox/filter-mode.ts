import type { OptionItem, OptionModel } from './options.js';
import { normalizeText } from './text-normalizer.js';

/** `client`: the control filters the loaded items. `server`: the source already did. */
export type FilterMode = 'client' | 'server';
export type MatchMode = 'contains' | 'startsWith';

/** Static data filters on the client; async sources filter on the server. */
export function defaultFilterMode(source: 'static' | 'async'): FilterMode {
  return source === 'static' ? 'client' : 'server';
}

export interface TextFoldOptions {
  /** Default `true`. */
  ignoreCase?: boolean;
  /** Folds diacritics with Unicode NFD normalization. Default `false`. */
  ignoreDiacritics?: boolean;
}

/** Normalizes text for matching: NFC, optional diacritic folding (NFD), optional case folding. */
export function foldText(text: string, options: TextFoldOptions = {}): string {
  return normalizeText(text, {
    caseSensitive: options.ignoreCase === false,
    ignoreDiacritics: options.ignoreDiacritics === true,
    trim: false,
    collapseWhitespace: false,
  }).text;
}

export interface FilterConfig<T> extends TextFoldOptions {
  filterMode: FilterMode;
  matchMode?: MatchMode;
  /** Overrides `matchMode`. Called with the original item and the query. */
  filterPredicate?: (item: T, query: string) => boolean;
}

/**
 * Applies the filtering mode. In `server` mode the items are returned untouched. In `client` mode
 * an empty query keeps everything; `filterPredicate` overrides `matchMode`; otherwise every field
 * from the option model's `filterFields` is matched.
 */
export function filterOptions<T>(
  model: OptionModel<T>,
  query: string,
  config: FilterConfig<T>,
): readonly OptionItem<T>[] {
  if (config.filterMode === 'server') return model.options;
  const needle = foldText(query.trim(), config);
  if (needle === '') return model.options;
  const { filterPredicate } = config;
  const startsWith = config.matchMode === 'startsWith';
  return model.options.filter((option) => {
    if (filterPredicate) {
      try {
        return filterPredicate(option.item, query);
      } catch {
        return false;
      }
    }
    return model.searchTexts(option).some((text) => {
      const haystack = foldText(text, config);
      return startsWith
        ? haystack.startsWith(needle)
        : haystack.includes(needle);
    });
  });
}

export interface SearchOptionsConfig<T> extends FilterConfig<T> {
  /** Caps the number of returned options. The rest is reported as `hidden`. */
  maxResults?: number;
  /** A precomputed index from {@link FilterIndex}; used instead of folding on every keystroke. */
  index?: FilterIndex<T>;
}

export interface SearchResult<T> {
  options: readonly OptionItem<T>[];
  /** Matches before `maxResults` was applied. */
  total: number;
  /** Matches hidden by `maxResults`, for a "+N more" hint row. */
  hidden: number;
}

/**
 * Precomputed, folded search strings for an option model. Build it once per data change; the
 * accessors are not re-evaluated while typing.
 */
export class FilterIndex<T> {
  private folded: string[][] = [];

  constructor(
    private readonly model: OptionModel<T>,
    private readonly fold: TextFoldOptions = {},
  ) {
    this.rebuild();
  }

  /** Recomputes the index. Call after `model.update()`. */
  rebuild(): void {
    this.folded = this.model.options.map((option) =>
      this.model.searchTexts(option).map((text) => foldText(text, this.fold)),
    );
  }

  /** Whether the option at `position` (index in `model.options`) matches the folded needle. */
  matches(position: number, needle: string, startsWith: boolean): boolean {
    return (this.folded[position] ?? []).some((text) =>
      startsWith ? text.startsWith(needle) : text.includes(needle),
    );
  }

  get size(): number {
    return this.folded.length;
  }
}

/**
 * Like {@link filterOptions} with a result cap and an optional precomputed index. The cap never
 * changes which items match; `hidden` says how many were left out.
 */
export function searchOptions<T>(
  model: OptionModel<T>,
  query: string,
  config: SearchOptionsConfig<T>,
): SearchResult<T> {
  let matched: readonly OptionItem<T>[];
  const { index } = config;
  const needle = foldText(query.trim(), config);
  if (
    index &&
    config.filterMode === 'client' &&
    !config.filterPredicate &&
    needle !== ''
  ) {
    const startsWith = config.matchMode === 'startsWith';
    matched = model.options.filter((_, position) =>
      index.matches(position, needle, startsWith),
    );
  } else {
    matched = filterOptions(model, query, config);
  }
  const limit = config.maxResults;
  if (limit === undefined || matched.length <= limit) {
    return { options: matched, total: matched.length, hidden: 0 };
  }
  return {
    options: matched.slice(0, Math.max(0, limit)),
    total: matched.length,
    hidden: matched.length - Math.max(0, limit),
  };
}
