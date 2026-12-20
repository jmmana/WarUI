import type { DataViewHost } from './data-view-host.js';
import { dataViewFeatures as F } from './features.js';
import type {
  WarDataViewTemplateResult,
  WarDataViewItem,
  WarDataViewSeparatorContext,
  WarDataViewSeparatorTemplate,
  WarDataViewKey,
  WarDataViewItemStateContext,
} from './types.js';
import { nothing, html } from 'lit';
import { error } from './data-view-sort-data-state.js';
import { dev } from './data-view-constants.js';
import { key } from './data-view-masonry-strip-index.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';

/** Executes clearPersistedExpansion for WarDataView. */
export function clearPersistedExpansion(host: DataViewHost): void {
  F.clearPersistedExpansion?.(host as never);
}
/** Executes expandAll for WarDataView. */
export function expandAll(host: DataViewHost, level?: number): void {
  host.setGroups(undefined, true, 'api', level);
}
/** Executes collapseAll for WarDataView. */
export function collapseAll(host: DataViewHost, level?: number): void {
  host.setGroups(undefined, false, 'api', level);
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
export function rowTemplate(
  host: DataViewHost,
  key: WarDataViewKey,
  item: WarDataViewItem,
  index: number,
  prev?: WarDataViewItem,
): WarDataViewTemplateResult {
  return html`${host.separatorResult(prev, item, index)}${host.rowBody(key, item, index)}${host.detail ? F.renderDetail?.(host as never, key, item) : nothing}`;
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
export function selectItem(host: DataViewHost, key: WarDataViewKey): void {
  if (host.selectionMode === 'none' || host.selectedKeys.includes(key)) return;
  host.setSelection(
    host.selectionMode === 'single' ? [key] : [...host.selectedKeys, key],
  );
}
/** Executes toggleSelection for WarDataView. */
export function toggleSelection(host: DataViewHost, key: WarDataViewKey): void {
  if (host.selectionMode === 'none') return;
  if (host.selectedKeys.includes(key))
    host.setSelection(host.selectedKeys.filter((entry) => entry !== key));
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
    ? F.treeRowAttributes?.(host as never, key)
    : undefined;
  return html`<div
    role="row"
    tabindex=${host.selectionOptions ? (F.rowTabindex?.(host as never, key) ?? '0') : '0'}
    aria-busy=${ifDefined(host.pending.has(key) || F.itemState?.(host as never, key) === 'pending' ? 'true' : undefined)}
    aria-level=${ifDefined(tree?.level)}
    aria-expanded=${ifDefined(tree?.expanded)}
    data-tree-indent=${ifDefined(tree?.indent)}
    aria-setsize=${ifDefined(tree?.size ?? (host.virtual ? host.virtualTotal : undefined))}
    aria-posinset=${ifDefined(tree?.position ?? (host.virtual ? index + 1 : undefined))}
    class=${ifDefined(host.itemClasses(item, key, index))}
    style=${styleMap(host.itemStyles(item, key, index))}
    data-war-row
    data-key=${String(key)}
    aria-keyshortcuts=${ifDefined(host.editing ? F.editShortcut?.(host as never) : undefined)}
    aria-label=${ifDefined(host.rowLabel(item))}
    aria-selected=${String(F.isSelected ? F.isSelected(host as never, key) : host.selectedKeys.includes(key))}
    @click=${(event: MouseEvent) => {
      if (host.editing) F.editClick?.(host, key, event);
      if (host.selectionOptions)
        F.onRowClick?.(host as never, key, item, event);
      host.onItemClick?.(item, key);
      host.emit('item-click', { item, key });
    } }
    @contextmenu=${(event: MouseEvent) => {
      if (host.selectionOptions)
        F.onRowContextMenu?.(host as never, key, event);
    } }
    @dblclick=${(event: MouseEvent) => {
      if (host.editing) F.editDblClick?.(host, key, event);
      if (host.selectionOptions) F.onRowDoubleClick?.(host as never, key, item);
    } }
    @focusin=${() => {
      host.focusedKey = key;
      if (host.selectionOptions) F.onRowFocus?.(host as never, key);
    } }
    @keydown=${applyRowBody(host, key, index, item)}
  >
    ${host.editing ? html`${F.renderEditor?.(host, key)}${F.renderDirty?.(host, key)}` : nothing}${host.reorderable ? F.renderReorderHandle?.(host as never, key, item) : nothing}${host.selectionOptions ? html`${F.renderSelectionCheckbox?.(host as never, key)}${F.renderItemLink?.(host as never, key, item)}` : nothing}${applyRowBodyForRowBody(host, key, item, index, tree)}
  </div>`;
}

/** Applies row body for row body for rowBody. */
function applyRowBodyForRowBody(host: DataViewHost, key: WarDataViewKey, item: WarDataViewItem, index: number, tree: { level?: number; expanded?: string; size?: number; position?: number; indent?: string; } | undefined): any {
  return host.layout === 'table' && host.rowColumns.length && !host.isStacked()
    ? host.rowContent(key, item, index)
    : html`<div
            role="gridcell"
            aria-colspan=${host.columns.length || 1}
            style=${styleMap(tree?.indent ? { 'padding-inline-start': tree.indent } : {})}
          >
            ${host.treeData || host.detail ? (F.renderRowPrefix ?? F.renderTreeToggle)?.(host as never, key, item) : nothing}${host.rowContent(key, item, index)}
          </div>`;
}

/** Applies row body for rowBody. */
function applyRowBody(host: DataViewHost, key: WarDataViewKey, index: number, item: WarDataViewItem): any {
  return (event: KeyboardEvent) => {
    if (host.editing && F.editKeydown?.(host, event, key)) return;
    if (host.selectionOptions &&
      F.selectionKeydown?.(host as never, event, key))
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
      if (host.selectionOptions) {
        if (event.key === 'Enter' && F.onRowEnter?.(host as never, key, item))
          return;
        F.applySelection?.(host as never, key, event, 'keyboard');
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
