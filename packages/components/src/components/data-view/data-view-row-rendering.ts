import type { DataViewHost } from './data-view-host.js';
import { dataViewFeatures as F } from './features.js';
import { applySelectionCall, handleEarlySelectionKey } from './data-view-selection-calls.js';
import type {
  WarDataViewTemplateResult,
  WarDataViewItem,
  WarDataViewSeparatorContext,
  WarDataViewSeparatorTemplate,
  WarDataViewKey,
  WarDataViewItemStateContext,
} from './types.js';
import { nothing, html } from 'lit';
import { dev } from './data-view-constants.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setGroups } from './data-view-virtual-groups-detail.js';
import { rowLabel } from './data-view-flip-media-hooks.js';
import { getRowContent } from './data-view-local-mutations.js';
import { getSelectionOptions } from './selection-options.js';
import { handlePartCall } from './data-view-feature-calls.js';

/** Executes clearPersistedExpansion for WarDataView. */
function handleExpansionClear(host: DataViewHost): void {
  handlePartCall(host, 'localGroups', 'clearPersistedExpansion', undefined);
}
/** Executes expandAll for WarDataView. */
export function updateExpandAll(host: DataViewHost, level?: number): void {
  setGroups(host, undefined, true, 'api', level);
}
/** Executes collapseAll for WarDataView. */
export function updateCollapseAll(host: DataViewHost, level?: number): void {
  setGroups(host, undefined, false, 'api', level);
}
/** Executes localGroupsTemplate for WarDataView. */
export function localGroupsTemplate(
  host: DataViewHost,
): WarDataViewTemplateResult {
  return host.renderFeature('localGroups') as WarDataViewTemplateResult;
}
/** Executes separatorResult for WarDataView. */
export function separatorResult(
  host: DataViewHost,
  prev: WarDataViewItem | undefined,
  next: WarDataViewItem,
  index: number,
): unknown {
  const template = host.separatorTemplate;
  if (!template || !host.showSeparators || !prev) return nothing;
  const context: WarDataViewSeparatorContext = { prev, next, index };
  let content: ReturnType<WarDataViewSeparatorTemplate>;
  try {
    content = template(context);
  } catch (error) {
    if (dev()) console.warn('WarDataView separatorTemplate threw', error);
    return nothing;
  }
  return content == null || (content as unknown) === nothing
    ? nothing
    : html`<div role="separator" part="separator">${content}</div>`;
}
/** Executes rowTemplate for WarDataView. */
export function getRowTemplate(
  host: DataViewHost,
  key: WarDataViewKey,
  item: WarDataViewItem,
  index: number,
  prev?: WarDataViewItem,
): WarDataViewTemplateResult {
  return html`${separatorResult(host, prev, item, index)}${rowBody(host, key, item, index)}${host.detail ? F.renderDetail?.(host, key, item) : nothing}`;
}
/** Executes itemClasses for WarDataView. */
export function itemClasses(
  host: DataViewHost,
  item: WarDataViewItem,
  key: WarDataViewKey,
  index: number,
): string | undefined {
  const context: WarDataViewItemStateContext = {
    selected: host.selectedKeys.includes(key),
    focused: host.focusedKey === key,
    index,
  };
  const names = new Set<string>();
  try {
    const result = host.itemClass?.(item, context);
    const add = (value: unknown) => {
      if (typeof value === 'string')
        for (const name of value.split(/\s+/)) if (name) names.add(name);
    };
    if (typeof result === 'string') add(result);
    else if (Array.isArray(result)) result.forEach(add);
    else if (result && typeof result === 'object')
      for (const [name, on] of Object.entries(result)) if (on) add(name);
  } catch (error) {
    if (dev()) console.warn('WarDataView itemClass threw', error);
  }
  if (context.selected) names.add('selected');
  if (context.focused) names.add('focused');
  return names.size ? [...names].join(' ') : undefined;
}
/** Executes selectItem for WarDataView. */
export function setItem(host: DataViewHost, key: WarDataViewKey): void {
  if (host.selectionMode === 'none' || host.selectedKeys.includes(key)) return;
  setSelection(host, 
    host.selectionMode === 'single' ? [key] : [...host.selectedKeys, key],
  );
}
/** Executes toggleSelection for WarDataView. */
export function toggleSelection(host: DataViewHost, key: WarDataViewKey): void {
  if (host.selectionMode === 'none') return;
  if (host.selectedKeys.includes(key))
    setSelection(host, host.selectedKeys.filter((entry) => entry !== key));
  else host.selectItem(key);
}
/** Executes setSelection for WarDataView. */
export function setSelection(host: DataViewHost, keys: WarDataViewKey[]): void {
  host.selectedKeys = keys;
  host.emit('selection-change', { keys });
}
/** Executes removeWithFocus for WarDataView. */
export function removeWithFocus(host: DataViewHost, key: WarDataViewKey): void {
  const order = host.visible().map(([entry]) => entry);
  const at = order.indexOf(key);
  const next = order[at + 1] ?? order[at - 1];
  const hadFocus = Boolean(host.shadowRoot?.activeElement);
  void Promise.resolve(host.removeItems(key)).then(async () => {
    await host.updateComplete;
    if (!hadFocus) return;
    const target =
      next === undefined
        ? host.renderRoot.querySelector<HTMLElement>('[part="empty"]')
        : host.renderRoot.querySelector<HTMLElement>(
            `[data-war-row][data-key="${String(next)}"]`,
          );
    target?.focus();
  });
}
/** Executes rowBody for WarDataView. */
export function rowBody(
  host: DataViewHost,
  key: WarDataViewKey,
  item: WarDataViewItem,
  index: number,
): WarDataViewTemplateResult {
  return computeTree(host, key, index, item);
}

/** Computes tree for rowBody. */
function computeTree(host: DataViewHost, key: WarDataViewKey, index: number, item: WarDataViewItem) {
  const tree = host.treeData
    ? F.treeRowAttributes?.(host, key)
    : undefined;
  return html`<div
    role="row"
    part="row"
    tabindex=${getSelectionOptions(host) ? (F.rowTabindex?.(host, key) ?? '0') : '0'}
    aria-busy=${ifDefined(host.pending.has(key) || F.itemState?.(host as never, key) === 'pending' ? 'true' : undefined)}
    aria-level=${ifDefined(tree?.level)}
    aria-expanded=${ifDefined(tree?.expanded)}
    data-tree-indent=${ifDefined(tree?.indent)}
    aria-setsize=${ifDefined(tree?.size ?? (host.virtual ? host.virtualTotal : undefined))}
    aria-posinset=${ifDefined(tree?.position ?? (host.virtual ? index + 1 : undefined))}
    class=${ifDefined(itemClasses(host, item, key, index))}
    style=${styleMap(host.itemStyles(item, key, index))}
    data-war-row
    data-key=${String(key)}
    aria-keyshortcuts=${ifDefined(host.editing ? F.editShortcut?.(host as never) : undefined)}
    aria-label=${ifDefined(rowLabel(host, item))}
    aria-selected=${host.selectionMode === 'none' ? nothing : String(F.isSelected ? F.isSelected(host, key) : host.selectedKeys.includes(key))}
    aria-disabled=${getSelectionOptions(host)?.isItemDisabled?.(item, key) ? 'true' : nothing}
    @click=${(event: MouseEvent) => {
      if (host.editing) F.editClick?.(host, key, event);
      if (getSelectionOptions(host))
        applySelectionCall(host, () => F.onRowClick?.(host, key, item, event), undefined);
      host.onItemClick?.(item, key);
      host.emit('item-click', { item, key });
    } }
    @contextmenu=${(event: MouseEvent) => {
      if (getSelectionOptions(host))
        F.onRowContextMenu?.(host, key, event);
    } }
    @dblclick=${(event: MouseEvent) => {
      if (host.editing) F.editDblClick?.(host, key, event);
      if (getSelectionOptions(host))
        applySelectionCall(host, () => F.onRowDoubleClick?.(host, key, item), undefined);
    } }
    @focusin=${() => {
      host.focusedKey = key;
      if (getSelectionOptions(host)) F.onRowFocus?.(host, key);
    } }
    @keydown=${applyRowBody(host, key, index, item)}
  >
    ${host.editing ? html`${F.renderEditor?.(host, key)}${F.renderDirty?.(host, key)}` : nothing}${host.reorderable ? F.renderReorderHandle?.(host, key, item) : nothing}${getSelectionOptions(host) ? html`${F.renderSelectionCheckbox?.(host, key)}${F.renderItemLink?.(host, key, item)}` : nothing}${applyRowBodyForRowBody(host, key, item, index, tree)}
  </div>`;
}

/** Applies row body for row body for rowBody. */
function applyRowBodyForRowBody(host: DataViewHost, key: WarDataViewKey, item: WarDataViewItem, index: number, tree: { level?: number; expanded?: string; size?: number; position?: number; indent?: string; } | undefined) {
  return host.layout === 'table' && host.rowColumns.length && !host.isStacked()
    ? getRowContent(host, key, item, index)
    : html`<div
            role="gridcell"
            part="cell content"
            aria-colspan=${host.columns.length || 1}
            style=${styleMap(tree?.indent ? { 'padding-inline-start': tree.indent } : {})}
          >
            ${host.treeData || host.detail ? (F.renderRowPrefix ?? F.renderTreeToggle)?.(host, key, item) : nothing}${getRowContent(host, key, item, index)}
          </div>`;
}

/** Applies row body for rowBody. */
function applyRowBody(host: DataViewHost, key: WarDataViewKey, index: number, item: WarDataViewItem) {
  return (event: KeyboardEvent) => {
    if (host.editing && F.editKeydown?.(host, event, key)) return;
    if (getSelectionOptions(host) &&
      (F.selectionKeydown?.(host, event, key) ||
        handleEarlySelectionKey(host, event, () => F.selectionKeydown?.(host, event, key))))
      return;
    const embedded = event.target instanceof HTMLElement &&
      event.target !== event.currentTarget &&
      /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName);
    if (!embedded &&
      (event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'Home' ||
        event.key === 'End' ||
        (['strip', 'grid', 'masonry'].includes(host.layout) &&
          (event.key === 'ArrowLeft' || event.key === 'ArrowRight')))) {
      event.preventDefault();
      if (host.virtual) {
        const { goal, order } = computeOrder(host, key, event);
        if (goal === undefined) return;
        computeFocusGoal(host, goal, order);
        return;
      }
      computeRows(host, event, index);
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (getSelectionOptions(host)) {
        if (event.key === 'Enter' && F.onRowEnter?.(host, key, item))
          return;
        applySelectionCall(host, () => F.applySelection?.(host, key, event, 'keyboard'), undefined);
      } else host.toggleSelection(key);
    }
  };
}

/** Computes focus goal for rowBody. */
function computeFocusGoal(host: DataViewHost, goal: WarDataViewKey, order: WarDataViewKey[]) {
  const focusGoal = (): void => host.renderRoot
    .querySelector<HTMLElement>(
      `[data-war-row][data-key="${String(goal)}"]`
    )
    ?.focus();
  if (!host.virtualKeys.includes(goal)) {
    host.scrollToItem(order.indexOf(goal));
    void host.updateComplete.then(focusGoal);
  } else focusGoal();
}

/** Computes order for rowBody. */
function computeOrder(host: DataViewHost, key: WarDataViewKey, event: KeyboardEvent) {
  const order = host.visible().map(([entry]) => entry);
  const from = order.indexOf(key);
  const step = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1;
  const to = event.key === 'Home'
    ? 0
    : event.key === 'End'
      ? order.length - 1
      : from + step;
  const goal = order[Math.max(0, Math.min(order.length - 1, to))];
  return { goal, order };
}

/** Computes rows for rowBody. */
function computeRows(host: DataViewHost, event: KeyboardEvent, index: number) {
  const rows = host.renderRoot.querySelectorAll<HTMLElement>(
    '[data-war-row][tabindex]'
  );
  const target = event.key === 'Home'
    ? 0
    : event.key === 'End'
      ? rows.length - 1
      : index +
      (event.key === 'ArrowDown' ||
        (event.key === 'ArrowRight' && !host.isRtl()) ||
        (event.key === 'ArrowLeft' && host.isRtl())
        ? 1
        : -1);
  rows[Math.max(0, Math.min(rows.length - 1, target))]?.focus();
}

export { handleExpansionClear as clearPersistedExpansion };
