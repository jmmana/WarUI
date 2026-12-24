import { html, nothing, type TemplateResult } from 'lit';
import { registerDataViewFeatures, dataViewFeatures } from './features.js';
import {
  commitSelection,
  getSelectionModel,
  renderSelectAllBanner,
  selectAllState,
  toggleSelectAll,
  type WarDataViewSelectionOptions,
} from './selection.js';
import { getSelectionOptions } from './selection-options.js';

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
export function getSelectionSummary(host: KeepHost): string {
  const model = getSelectionModel(host as never);
  // In exclude mode the keys held are not the rows selected.
  const total =
    model.mode === 'exclude'
      ? model.count.toLocaleString((host as { locale?: string }).locale || undefined)
      : model.count;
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
  dataViewFeatures.positionMenu?.(host);
  if (host.selectionOptions?.preserveSelectionOnFilter === false)
    pruneSelection(host);
}

/** The header checkbox of checkbox mode. */
function renderSelectAllBox(
  host: KeepHost,
  options: WarDataViewSelectionOptions,
): TemplateResult | typeof nothing {
  if (host.selectionMode !== 'checkbox') return nothing;
  return html`<input
    type="checkbox"
    part="select-all-checkbox"
    aria-label=${options.maxSelection === undefined ? 'Select all on page' : `Select first ${options.maxSelection}`}
    .checked=${selectAllState(host as never) === 'all'}
    .indeterminate=${selectAllState(host as never) === 'mixed'}
    @click=${() => toggleSelectAll(host as never)}
  />`;
}

/** The selection toolbar: all-on-page banner and hidden-items summary. */
export function renderSelectionBar(
  host: KeepHost,
): TemplateResult | typeof nothing {
  const options = getSelectionOptions(host);
  if (!options || host.selectionMode === 'none') return nothing;
  const menu = dataViewFeatures.renderContextMenu?.(host) ?? nothing;
  const bulk = dataViewFeatures.renderBulkBar?.(host) ?? nothing;
  const showChip =
    options.showHiddenSelectionNotice !== false &&
    getSelectionModel(host as never).count > 0;
  const limit = dataViewFeatures.atLimit?.(host)
    ? html`<span role="status" id="war-limit-message" part="limit-message"
        >Limit of ${options.maxSelection} reached</span
      >`
    : nothing;
  const notice = dataViewFeatures.renderRestoreNotice?.(host) ?? nothing;
  const all = renderSelectAllBox(host, options);
  const chip = showChip
    ? html`<div role="status" part="selection-summary">
        ${getSelectionSummary(host)}
      </div>`
    : nothing;
  const banner = renderSelectAllBanner(host as never);
  const content = html`${all}${notice}${limit}${chip}${bulk}${banner}`;
  const hasLine =
    host.selectionMode === 'checkbox' ||
    options.showHiddenSelectionNotice !== false ||
    !!options.bulkActions?.length;
  // The line is there before the first selection, so selecting moves no row.
  return hasLine
    ? html`${menu}<div
          part="selection-area"
          style="display:flex;align-items:center;gap:0.5rem;min-block-size:2rem;white-space:nowrap"
        >${content}</div>`
    : html`${menu}${content}`;
}

registerDataViewFeatures({
  syncSelection: syncKeep,
  renderSelectionBar: renderSelectionBar,
  hiddenSelectedKeys: hiddenSelectedKeys,
  selectionSummary: getSelectionSummary,
  pruneSelection: pruneSelection,
});
