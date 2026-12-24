import { html, nothing, type TemplateResult } from 'lit';
import { registerDataViewFeatures, dataViewFeatures } from './features.js';
import { devWarn } from '../../base/dev-warn.js';
import {
  clearSelection,
  commitSelection,
  isSelectable,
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

const filters = new WeakMap<object, unknown[]>();

/**
 * 'All matching' stands for the query it was made on: a new filter or search
 * resets an exclude-mode selection to an empty one.
 */
function handleDatasetFilter(host: KeepHost): void {
  const { filter, searchText } = host as { filter?: unknown; searchText?: string };
  const before = filters.get(host);
  filters.set(host, [filter, searchText]);
  if (!before || (before[0] === filter && before[1] === searchText)) return;
  if (getSelectionModel(host as never).mode === 'exclude')
    clearSelection(host as never);
}

const controlledBefore = new WeakMap<object, boolean>();
const warned = new WeakMap<object, string>();

/** Development hints about a selection that the application owns. */
function handleControlledHints(host: KeepHost): void {
  const controlled = !!host.selectionOptions?.controlled;
  if (controlled && controlledBefore.get(host) === false)
    devWarn('war-data-view', 'selection changed from uncontrolled to controlled.');
  controlledBefore.set(host, controlled);
  if (!controlled) return;
  const unknown = host.selectedKeys.filter((key) => host.getItemByKey?.(key) === undefined);
  const locked = host.selectedKeys.filter(
    (key) => !unknown.includes(key) && !isSelectable(host as never, key),
  );
  const text = [
    unknown.length ? `selectedKeys not in the data are kept: ${unknown.join(', ')}.` : '',
    locked.length ? `selectedKeys that cannot be selected: ${locked.join(', ')}.` : '',
  ].join(' ').trim();
  if (text && text !== warned.get(host)) devWarn('war-data-view', text);
  warned.set(host, text);
}

/** After each render: prunes hidden keys when preservation is switched off. */
function syncKeep(host: KeepHost): void {
  base?.(host as never);
  dataViewFeatures.positionMenu?.(host);
  if (host.selectionOptions?.preserveSelectionOnFilter === false)
    pruneSelection(host);
  handleDatasetFilter(host);
  handleControlledHints(host);
}

const formatAriaChecked = (state: string): string =>
  state === 'mixed' ? 'mixed' : String(state === 'all');

/** Hides the unchecked boxes until hover or focus, while nothing is selected. */
function renderOverlayStyle(
  host: KeepHost,
  options: WarDataViewSelectionOptions,
): TemplateResult | typeof nothing {
  if (options.checkboxPosition !== 'overlay-on-hover' || host.selectedKeys.length)
    return nothing;
  return html`<style>
    @media (hover: hover) {
      [data-war-row]:not(:hover):not(:focus-within) [part='selection-checkbox'] {
        opacity: 0;
      }
    }
  </style>`;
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
    aria-checked=${formatAriaChecked(selectAllState(host as never))}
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
  const content = html`${renderOverlayStyle(host, options)}${all}${notice}${limit}${chip}${bulk}${banner}`;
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
