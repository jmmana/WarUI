import { DataListBaseEditorRows } from './data-list-base-editor-rows.js';
import { closeAllFilters, clearFilter, clearStoredState, handleValidateFilterModel, setFilter, toggleFacet } from './data-list-filters-chips.js';
import { getDataListHost } from './data-list-host.js';
import { type WarDataListQueryFilterModel } from './query.js';

export class DataListBaseFiltersChips extends DataListBaseEditorRows {

  setFilter(model: WarDataListQueryFilterModel | undefined, source = 'api',): void { setFilter(getDataListHost(this), model, source); }

  clearFilter(): void { clearFilter(getDataListHost(this)); }

  clearAllFilters(): void { closeAllFilters(getDataListHost(this)); }

  validateFilterModel(model: WarDataListQueryFilterModel = getDataListHost(this).filterModel ?? [],): string[] { return handleValidateFilterModel(getDataListHost(this), model); }

  toggleFacet(field: string, value: unknown): void { toggleFacet(getDataListHost(this), field, value); }

  clearStoredState(): void { clearStoredState(getDataListHost(this)); }
}
