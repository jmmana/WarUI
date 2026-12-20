import { getMatchRanges, sortLabel, sortTemplate, toolbarContext } from './data-view-sort-data-state.js';
import { toolbarTemplate, slotContext, slotWrapper, slotTemplate, itemCount, emptyContext, errorContext, setFilterExpression, getFilterExpression, validateFilterExpression, registerOperator } from './data-view-slots-filter-expression.js';
import type {
  WarDataViewItem,
  WarDataViewTemplateResult,
  WarDataViewToolbarContext,
  WarDataViewSlotContext,
  WarDataViewEmptyContext,
  WarDataViewErrorContext,
  WarDataViewFilterExpression,
  WarDataViewActiveFilter,
} from './types.js';
import { getDataViewHost } from './data-view-host.js';
import { nothing } from 'lit';
import type {
  WarDataViewExpressionError,
  WarDataViewOperator,
} from './expression.js';
import { getActiveFilters, removeFilter, clearAll } from './data-view-slots-filter-expression.js';
import { chipsTemplate, presetsAdapter, getPresets, loadPresets, savePreset } from './data-view-presets-query-state.js';
import type { WarDataViewPresetStorage, WarDataViewPreset } from './presets.js';
import { applyPreset, renamePreset, deletePreset, presetModified, presetsTemplate, getQueryState, setQueryState } from './data-view-presets-query-state.js';
import { queryStateChanged, getFilters, setFacetValue, facetPanel, resultCount } from './data-view-facets-search-layout.js';
import type { WarDataViewQueryState } from './querystate.js';
import type { WarDataViewFacetValue } from './facets.js';
import { DataViewStateSortBase } from './data-view-base-state-sort.js';

/** Holds the toolbar, slot, filter expression, chip, preset and query state handling of the data view. */
export class DataViewToolbarFilterBase extends DataViewStateSortBase {
  /** Character ranges of the fuzzy or exact match in one field of an item. */
  getMatchRanges(item: WarDataViewItem, field: string): [number, number][] {
    return getMatchRanges(getDataViewHost(this), item, field);
  }

  /** @internal */ sortLabel(): string {
    return sortLabel(getDataViewHost(this));
  }

  protected sortTemplate(): WarDataViewTemplateResult | typeof nothing {
    return sortTemplate(getDataViewHost(this));
  }

  /** Context handed to the toolbar slot; its methods drive the view directly. */
  get toolbarContext(): WarDataViewToolbarContext {
    return toolbarContext(getDataViewHost(this));
  }

  protected toolbarTemplate(
    position: 'top' | 'bottom',
  ): WarDataViewTemplateResult | typeof nothing {
    return toolbarTemplate(getDataViewHost(this), position);
  }

  /** Context handed to the header and footer slots. */
  get slotContext(): WarDataViewSlotContext {
    return slotContext(getDataViewHost(this));
  }

  protected slotWrapper(
    label: 'Header' | 'Footer',
    template:
      | ((context: WarDataViewSlotContext) => WarDataViewTemplateResult)
      | undefined,
  ): WarDataViewTemplateResult | typeof nothing {
    return slotWrapper(getDataViewHost(this), label, template);
  }

  protected slotTemplate(
    template:
      | ((context: WarDataViewSlotContext) => WarDataViewTemplateResult)
      | undefined,
  ): WarDataViewTemplateResult | typeof nothing {
    return slotTemplate(getDataViewHost(this), template);
  }

  get itemCount(): number {
    return itemCount(getDataViewHost(this));
  }

  /** Context handed to the empty-state templates. */
  get emptyContext(): WarDataViewEmptyContext {
    return emptyContext(getDataViewHost(this));
  }

  /** Context handed to errorTemplate as its third argument. */
  protected errorContext(): WarDataViewErrorContext {
    return errorContext(getDataViewHost(this));
  }

  setFilterExpression(
    expression: WarDataViewFilterExpression | undefined,
  ): WarDataViewExpressionError[] {
    return setFilterExpression(getDataViewHost(this), expression);
  }

  getFilterExpression(): WarDataViewFilterExpression | undefined {
    return getFilterExpression(getDataViewHost(this));
  }

  validateFilterExpression(expression: unknown): WarDataViewExpressionError[] {
    return validateFilterExpression(getDataViewHost(this), expression);
  }

  registerOperator(name: string, operator: WarDataViewOperator): void {
    registerOperator(getDataViewHost(this), name, operator);
  }

  /** Everything narrowing the data: search, facet selections and expression. */
  getActiveFilters(): WarDataViewActiveFilter[] {
    return getActiveFilters(getDataViewHost(this));
  }

  /** Removes one active filter by chip id. */
  removeFilter(id: string, source: 'user' | 'api' = 'api'): void {
    removeFilter(getDataViewHost(this), id, source);
  }

  /** Resets the configured scopes in one pass; defaultFilters replace empty facets. */
  clearAll(): void {
    clearAll(getDataViewHost(this));
  }

  protected chipsTemplate(): WarDataViewTemplateResult | typeof nothing {
    return chipsTemplate(getDataViewHost(this));
  }

  protected presetsAdapter(): WarDataViewPresetStorage {
    return presetsAdapter(getDataViewHost(this));
  }

  /** Built-in presets followed by the stored ones. */
  getPresets(): WarDataViewPreset[] {
    return getPresets(getDataViewHost(this));
  }

  /** Loads stored presets; adapter errors become a non-blocking message. */
  loadPresets(): Promise<void> {
    return loadPresets(getDataViewHost(this));
  }

  /** Saves the current view as a named preset; a duplicate name is rejected unless overwrite is true. */
  savePreset(
    name: string,
    overwrite = false,
  ): Promise<WarDataViewPreset | null> {
    return savePreset(getDataViewHost(this), name, overwrite);
  }

  /** Replaces the scoped query state with the preset in one change; invalid parts are dropped. */
  applyPreset(id: string): boolean {
    return applyPreset(getDataViewHost(this), id);
  }

  renamePreset(id: string, name: string): Promise<boolean> {
    return renamePreset(getDataViewHost(this), id, name);
  }

  deletePreset(id: string): Promise<boolean> {
    return deletePreset(getDataViewHost(this), id);
  }

  /** True when the view differs from the applied preset. */
  get presetModified(): boolean {
    return presetModified(getDataViewHost(this));
  }

  protected presetsTemplate(): WarDataViewTemplateResult | typeof nothing {
    return presetsTemplate(getDataViewHost(this));
  }

  /** Sort, search, scope, facets and expression as one serializable object. */
  getQueryState(): WarDataViewQueryState {
    return getQueryState(getDataViewHost(this));
  }

  /** Restores a query state in one update; unknown facet ids are dropped. */
  setQueryState(state: WarDataViewQueryState | null): void {
    setQueryState(getDataViewHost(this), state);
  }

  protected queryStateChanged(): void {
    queryStateChanged(getDataViewHost(this));
  }

  /** Active facet selections by id. */
  getFilters(): Record<string, WarDataViewFacetValue> {
    return getFilters(getDataViewHost(this));
  }

  /** Sets one facet selection (null clears it); fires onFilterChange once. */
  setFacetValue(
    id: string,
    value: WarDataViewFacetValue | null,
    source: 'user' | 'api' = 'api',
  ): void {
    setFacetValue(getDataViewHost(this), id, value, source);
  }

  protected facetPanel(): WarDataViewTemplateResult | typeof nothing {
    return facetPanel(getDataViewHost(this));
  }

  /** Number of items matching the current search, filters and expression. */
  get resultCount(): number {
    return resultCount(getDataViewHost(this));
  }
}
