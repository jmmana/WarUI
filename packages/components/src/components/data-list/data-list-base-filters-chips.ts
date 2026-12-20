import { DataListBaseEditorRows } from './data-list-base-editor-rows.js';
import { chips,clearAllFilters,clearFilter,clearStoredState,handleValidateFilterModel,highlighted,persistQuery,restoreQuery,setFilter,toggleFacet } from './data-list-filters-chips.js';
import { getDataListHost } from './data-list-host.js';
import { type WarDataListQueryFilterModel } from './query.js';

export class DataListBaseFiltersChips extends DataListBaseEditorRows {
  private highlighted(text: string) { return highlighted(getDataListHost(this), text); }

  setFilter(model: WarDataListQueryFilterModel | undefined, source = 'api',): void { setFilter(getDataListHost(this), model, source); }

  clearFilter(): void { clearFilter(getDataListHost(this)); }

  clearAllFilters(): void { clearAllFilters(getDataListHost(this)); }

  validateFilterModel(model: WarDataListQueryFilterModel = getDataListHost(this).filterModel ?? [],): string[] { return handleValidateFilterModel(getDataListHost(this), model); }

  toggleFacet(field: string, value: unknown): void { toggleFacet(getDataListHost(this), field, value); }

  private chips(): { id: string; label: string; remove: () => void }[] { return chips(getDataListHost(this)); }

  private persistQuery(): void { persistQuery(getDataListHost(this)); }

  clearStoredState(): void { clearStoredState(getDataListHost(this)); }

  private restoreQuery(): void { restoreQuery(getDataListHost(this)); }
}
