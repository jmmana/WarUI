import { getMultiSelectHost } from './multi-select-host.js';
import { setFilter, clearFilter, getFilterState, getMatchInfo, clearMatching } from './multi-select-search.js';
import { selectAllMatching } from './multi-select-search.js';
import { filterOffThread, fireSearch } from './multi-select-search.js';
import { setSearchQuery, getSearchQuery } from './multi-select-search.js';
import { prepareSearchIndex, shouldAutofocusSearch } from './multi-select-search.js';
import { onInput } from './multi-select-search.js';
import { MultiSelectBaseRenderPanel } from './multi-select-base-render-panel.js';

export class MultiSelectBaseSearch extends MultiSelectBaseRenderPanel {
  /** Sets the search text programmatically (F22). */
  setFilter(query: string): void { setFilter(getMultiSelectHost(this), query); }

  clearFilter(): void { clearFilter(getMultiSelectHost(this)); }

  getFilterState(): { query: string; count: number; hidden: number } { return getFilterState(getMultiSelectHost(this)); }

  /** Match metadata for a value in the current results (F24): tier and ranges per label. */
  getMatchInfo(value: unknown,): { tier: number; ranges: readonly [number, number][] } | undefined { return getMatchInfo(getMultiSelectHost(this), value); }

  /** Clears only the selected options that match the active filter (F07). */
  clearMatching(): boolean { return clearMatching(getMultiSelectHost(this)); }

  /** Query-based 'select all matching' that does not load every item (F22). */
  selectAllMatching(): { query: string; total: number | undefined } { return selectAllMatching(getMultiSelectHost(this)); }

  /** Indexes of options whose label contains the query, computed in time slices (A11-F14). */
  filterOffThread(query: string): Promise<number[]> { return filterOffThread(getMultiSelectHost(this), query); }

  private fireSearch(query: string): void { fireSearch(getMultiSelectHost(this), query); }

  /** Writes the search text; immediate skips the debounce, openOnQuery opens the list (A20-F09). */
  setSearchQuery(text: string, options: { immediate?: boolean; openOnQuery?: boolean } = {},): void { setSearchQuery(getMultiSelectHost(this), text, options); }

  getSearchQuery(): string { return getSearchQuery(getMultiSelectHost(this)); }

  /** Warms the search index now instead of on first use; emits indexready once (A22-F16). */
  prepareSearchIndex(): void { prepareSearchIndex(getMultiSelectHost(this)); }

  /** Whether opening should focus the search input (A23-F11). */
  shouldAutofocusSearch(): boolean { return shouldAutofocusSearch(getMultiSelectHost(this)); }

  private readonly onInput = (event: Event): void => onInput(getMultiSelectHost(this), event);
}
