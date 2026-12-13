import { html, nothing, type TemplateResult } from 'lit';
import { registerDataViewFeatures, dataViewFeatures } from './features.js';
import {
  commitSelection,
  renderSelectAllBanner,
  selectAllState,
  toggleSelectAll,
  type WarDataViewSelectionOptions,
} from './selection.js';

type Key = string | number;

interface KeepHost extends HTMLElement {
  selectedKeys: Key[];
  selectionMode: string;
  selectionOptions?: WarDataViewSelectionOptions;
  visibleKeys(): Key[];
  getItemByKey?(key: Key): unknown;
  onSelectionChange?: (change: never) => void;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

/** Selected keys that the current filter hides (they stay selected). */
export function hiddenSelectedKeys(host: KeepHost): Key[] {
  const visible = new Set(host.visibleKeys());
  return host.selectedKeys.filter(
    (key) => !visible.has(key) && host.getItemByKey?.(key) !== undefined,
  );
}

/** Text such as '7 selected (3 hidden by filter)'. */
export function selectionSummary(host: KeepHost): string {
  const total = host.selectedKeys.length;
  const hidden = hiddenSelectedKeys(host).length;
  return hidden
    ? `${total} selected (${hidden} hidden by filter)`
    : `${total} selected`;
}

/** Drops hidden keys from the selection, firing one reason='filter' change. */
export function pruneSelection(host: KeepHost, reason = 'filter'): Key[] {
  const hidden = hiddenSelectedKeys(host);
  if (!hidden.length) return [];
  commitSelection(
    host as never,
    host.selectedKeys.filter((key) => !hidden.includes(key)),
    'api',
    reason,
  );
  return hidden;
}

const base = dataViewFeatures.syncSelection;

/** After each render: prunes hidden keys when preservation is switched off. */
function syncKeep(host: KeepHost): void {
  base?.(host as never);
  dataViewFeatures.positionMenu?.(host as never);
  if (host.selectionOptions?.preserveSelectionOnFilter === false)
    pruneSelection(host);
}

/** The selection toolbar: all-on-page banner and hidden-items summary. */
export function renderSelectionBar(
  host: KeepHost,
): TemplateResult | typeof nothing {
  const options = host.selectionOptions;
  if (!options || host.selectionMode === 'none') return nothing;
  const menu = dataViewFeatures.renderContextMenu?.(host as never) ?? nothing;
  const bulk = dataViewFeatures.renderBulkBar?.(host as never) ?? nothing;
  const showChip =
    options.showHiddenSelectionNotice !== false && host.selectedKeys.length > 0;
  const limit = dataViewFeatures.atLimit?.(host as never)
    ? html`<span role="status" id="war-limit-message" part="limit-message"
        >Limit of ${options.maxSelection} reached</span
      >`
    : nothing;
  const notice =
    dataViewFeatures.renderRestoreNotice?.(host as never) ?? nothing;
  return html`${notice}${limit}${menu}${bulk}${
    showChip
      ? html`<div role="status" part="selection-summary">
          ${selectionSummary(host)}
        </div>`
      : nothing
  }${renderSelectAllBanner(host as never)}${
    host.selectionMode === 'checkbox'
      ? html`<input
          type="checkbox"
          part="select-all-checkbox"
          aria-label=${options.maxSelection === undefined ? 'Select all on page' : `Select first ${options.maxSelection}`}
          .checked=${selectAllState(host as never) === 'all'}
          .indeterminate=${selectAllState(host as never) === 'mixed'}
          @click=${() => toggleSelectAll(host as never)}
        />`
      : nothing
  }`;
}

registerDataViewFeatures({
  syncSelection: syncKeep as never,
  renderSelectionBar: renderSelectionBar as never,
  hiddenSelectedKeys: hiddenSelectedKeys as never,
  selectionSummary: selectionSummary as never,
  pruneSelection: pruneSelection as never,
});
