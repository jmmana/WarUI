import type { OptionItem, OptionModel } from './options.js';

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

/** Normalizes text for matching: NFC, optional diacritic folding (NFD), optional lower-casing. */
export function foldText(text: string, options: TextFoldOptions = {}): string {
  let result = options.ignoreDiacritics
    ? text.normalize('NFD').replace(/\p{M}+/gu, '')
    : text.normalize('NFC');
  if (options.ignoreCase !== false) result = result.toLowerCase();
  return result;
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
