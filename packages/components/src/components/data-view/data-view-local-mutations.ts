import type { DataViewHost } from './data-view-host.js';
import type {
  WarDataViewItem,
  WarDataViewKey,
  WarDataViewTemplate,
  WarDataViewTemplateResult,
  WarDataViewItemsChanged,
} from './types.js';
import { html } from 'lit';
import { dataViewFeatures } from './features.js';
import type { WarDataViewDrawnColumn } from './virtualcolumns.js';
import { display, dev, snapshot } from './data-view-constants.js';
import { mediaBox } from './data-view-facets-search-layout.js';
import { selectTemplate } from './data-view-responsive-templates.js';

/** Executes insertLocal for WarDataView. */
export function insertLocal(
  host: DataViewHost,
  items: WarDataViewItem | WarDataViewItem[],
): void {
  host.localAdd(items);
}
/** Executes swapKey for WarDataView. */
export function applyKeySwap(
  host: DataViewHost,
  from: WarDataViewKey,
  item: WarDataViewItem,
  to: WarDataViewKey,
): void {
  const rows = host.rows.map((row, index) =>
    host.key(row, index) === from ? item : row,
  );
  host.selectedKeys = host.selectedKeys.map((key) => (key === from ? to : key));
  commitItems(host, rows, { added: [to], updated: [], removed: [from] });
}
/** Executes safeTemplate for WarDataView. */
export function safeTemplate(
  host: DataViewHost,
  template: WarDataViewTemplate,
): WarDataViewTemplateResult {
  try {
    return template();
  } catch {
    return html`Unable to display host content`;
  }
}
/** The columns a table draws: all that are shown, or only those in view when virtualized. */
export function getColumnsToDraw(host: DataViewHost) {
  return (
    dataViewFeatures.drawnColumns?.(host as never) ??
    host
      .shownColumns()
      .map((column, at): WarDataViewDrawnColumn => ({ column, at }))
  );
}

/** Executes templateFor for WarDataView. */
export function getTemplateFor(
  host: DataViewHost,
  item: WarDataViewItem,
  index: number,
): WarDataViewTemplateResult {
  const slots =
    host.layout === 'compact'
      ? host.compactSlots
      : host.layout === 'dense'
        ? host.denseSlots
        : [];
  if (host.isStacked() && host.rowColumns.length)
    return html`<dl role="presentation" class="stack">
      ${host.shownColumns().map(
        (column) =>
          html`<div role="presentation">
            <dt>${column.header ?? column.field}</dt>
            <dd>${host.cellValue(item, column)}</dd>
          </div>`,
      )}
    </dl>`;
  if (host.layout === 'table' && host.rowColumns.length)
    return html`${getColumnsToDraw(host).map(
      ({ column, at }) =>
        html`<div
          role="gridcell"
          part="cell"
          data-align=${column.align ?? 'start'}
          aria-colindex=${at + 1}
        >
          ${host.cellValue(item, column)}
        </div>`,
    )}`;
  if (slots.length)
    return html`${slots.map((field) => display(item[field])).join(' · ')}`;
  const body = computeSelected(host, item, index);
  if (body === null || body === undefined) {
    if (dev())
      console.warn(
        `WarDataView: template for "${host.layout}" returned nothing`,
      );
    return html`<span part="empty-item"></span>`;
  }
  return host.mediaField ? html`${mediaBox(host, item)}${body}` : body;
}
/** Computes selected for templateFor. */
function computeSelected(host: DataViewHost, item: WarDataViewItem, index: number) {
  const selected = selectTemplate(host, item, index);
  const template = selected?.template ??
    (host.activeBreakpoint
      ? host.responsiveTemplates?.[host.activeBreakpoint]
      : undefined) ??
    host.layoutTemplates[host.layout] ??
    host.templates[host.layout] ??
    (host.layout === 'grid' && host.cardTemplate
      ? host.cardTemplate
      : host.itemTemplate);
  const body = template(item, index, {
    ...host.templateContext(item, index),
    templateKey: selected?.key,
  });
  return body;
}

/** Executes rowContent for WarDataView. */
export function getRowContent(
  host: DataViewHost,
  key: WarDataViewKey,
  item: WarDataViewItem,
  index: number,
): WarDataViewTemplateResult {
  const cached = host.rowCache.get(key);
  const fingerprint = dev() ? snapshot(item) : '';
  if (cached && cached.item === item && !host.dirty.has(key)) {
    if (
      dev() &&
      host.updateMode === 'immutable' &&
      cached.snapshot !== fingerprint
    ) {
      console.warn(
        'WarDataView: replace mutated items immutably or use notifyChanged',
        key,
      );
      cached.snapshot = fingerprint;
    }
    return cached.template;
  }
  host.dirty.delete(key);
  const template = host.safeTemplate(() => getTemplateFor(host, item, index));
  host.rowCache.set(key, { item, snapshot: fingerprint, template });
  host.rowRenderCount.set(key, (host.rowRenderCount.get(key) ?? 0) + 1);
  host.renderedKeys.push(key);
  return template;
}
/** Executes restoreLayoutFocus for WarDataView. */
export function restoreLayoutFocus(host: DataViewHost): void {
  const key = host.restoreFocusKey;
  host.restoreFocusKey = undefined;
  if (key === undefined || !host.preserveFocus) return;
  const index = host.visible().findIndex(([entry]) => entry === key);
  const row = host.renderRoot.querySelectorAll<HTMLElement>(
    '[data-war-row][tabindex]',
  )[index];
  if (!row) return;
  row.focus({ preventScroll: true });
  if (host.scrollAnchor === 'focused')
    row.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  else if (host.scrollAnchor === 'top') host.scrollTop = 0;
}
/** Executes computeColumns for WarDataView. */
export function computeColumns(
  host: DataViewHost,
  width: number,
  gap: number,
): number {
  return Math.min(
    Math.max(1, Math.trunc(host.maxColumns) || 1),
    Math.max(1, Math.floor((width + gap) / (host.minItemWidth + gap))),
  );
}
/** Executes localAdd for WarDataView. */
export function applyLocalAdd(
  host: DataViewHost,
  items: WarDataViewItem | WarDataViewItem[],
): void {
  const incoming = Array.isArray(items) ? items : [items];
  const keys = new Set(host.keyed.keys());
  const added: WarDataViewKey[] = [];
  for (const [index, item] of incoming.entries()) {
    const key = host.key(item, host.rows.length + index);
    if (keys.has(key)) {
      if (dev()) throw new Error(`WarDataView duplicate key: ${key}`);
      continue;
    }
    keys.add(key);
    added.push(key);
  }
  const rows =
    host.insertPosition === 'start'
      ? [...incoming, ...host.rows]
      : [...host.rows, ...incoming];
  commitItems(host, rows, { added, updated: [], removed: [] });
}
/** Executes localUpdate for WarDataView. */
export function applyLocalUpdate(
  host: DataViewHost,
  items: WarDataViewItem | WarDataViewItem[],
  replace = false,
): void {
  const incoming = Array.isArray(items) ? items : [items];
  const patches = new Map(
    incoming.map((item, index) => [host.key(item, index), item]),
  );
  const updated: WarDataViewKey[] = [];
  const rows = host.rows.map((item, index) => {
    const key = host.key(item, index);
    const patch = patches.get(key);
    if (!patch) return item;
    updated.push(key);
    return replace ? patch : { ...item, ...patch };
  });
  commitItems(host, rows, { added: [], updated, removed: [] });
}
/** Executes localRemove for WarDataView. */
export function applyLocalRemove(
  host: DataViewHost,
  input:
    WarDataViewKey | WarDataViewItem | (WarDataViewKey | WarDataViewItem)[],
): void {
  const entries = Array.isArray(input) ? input : [input];
  const keys = new Set(
    entries.map((entry) =>
      typeof entry === 'object'
        ? host.key(entry, host.rows.indexOf(entry))
        : entry,
    ),
  );
  const removed = [...host.keyed.keys()].filter((key) => keys.has(key));
  commitItems(host, 
    host.rows.filter((item, index) => !keys.has(host.key(item, index))),
    { added: [], updated: [], removed },
  );
}
/** Executes upsertItems for WarDataView. */
export function applyItemsUpsert(
  host: DataViewHost,
  items: WarDataViewItem | WarDataViewItem[],
): void {
  const incoming = Array.isArray(items) ? items : [items];
  const rows = [...host.rows];
  const positions = new Map(
    rows.map((item, index) => [host.key(item, index), index]),
  );
  const change: WarDataViewItemsChanged = {
    added: [],
    updated: [],
    removed: [],
  };
  const added: WarDataViewItem[] = [];
  for (const item of incoming) {
    const key = host.key(item, rows.length + added.length);
    const index = positions.get(key);
    if (index === undefined) {
      positions.set(key, rows.length);
      rows.push(item);
      added.push(item);
      change.added.push(key);
    } else {
      rows[index] = { ...rows[index], ...item };
      change.updated.push(key);
    }
  }
  if (host.insertPosition === 'start' && added.length)
    rows.unshift(...rows.splice(rows.length - added.length));
  commitItems(host, rows, change);
}
/** Executes commitItems for WarDataView. */
export function commitItems(
  host: DataViewHost,
  rows: WarDataViewItem[],
  change: WarDataViewItemsChanged,
): void {
  host.accept(rows, 'items');
  host.onItemsChanged?.(change);
  host.emit('items-changed', change);
}
