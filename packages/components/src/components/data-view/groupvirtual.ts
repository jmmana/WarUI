import { registerDataViewFeatures } from './features.js';
import { isGroupCollapsed } from './groupexpand.js';
import type {
  WarDataViewGroupInfo,
  WarDataViewGroupOptions,
} from './grouping.js';

type Key = string | number;

export interface WarDataViewVirtualizeOptions {
  overscan?: number;
  estimatedRowHeight?: number;
  estimatedHeaderHeight?: number;
}

export type WarDataViewVirtualRowKind =
  'header' | 'item' | 'footer' | 'detail' | 'loading';

export interface WarDataViewVirtualRow {
  kind: WarDataViewVirtualRowKind;
  /** Stable identity: group key, item key plus a kind suffix. */
  id: string;
  level: number;
  groupKey: string;
  itemKey?: Key;
  /** 1-based position among the siblings, for aria-posinset. */
  posinset: number;
  setsize: number;
}

export interface WarDataViewVirtualWindow {
  start: number;
  end: number;
  before: number;
  after: number;
  total: number;
  rows: WarDataViewVirtualRow[];
}

interface VirtualHost extends HTMLElement {
  virtualize?: boolean | WarDataViewVirtualizeOptions;
  collapsedGroups: string[];
  expandedGroups?: string[];
  groupOptions?: WarDataViewGroupOptions;
  getGroups(): WarDataViewGroupInfo[];
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

interface State {
  heights: Map<string, number>;
  focusedId?: string;
  range: string;
  stickyOffset: number;
}

const states = new WeakMap<object, State>();
const stateOf = (host: object): State => {
  let state = states.get(host);
  if (!state)
    states.set(
      host,
      (state = { heights: new Map(), range: '', stickyOffset: 0 }),
    );
  return state;
};

const optionsOf = (
  host: VirtualHost,
): Required<WarDataViewVirtualizeOptions> => {
  const given = typeof host.virtualize === 'object' ? host.virtualize : {};
  return {
    overscan: given.overscan ?? 5,
    estimatedRowHeight: given.estimatedRowHeight ?? 40,
    estimatedHeaderHeight: given.estimatedHeaderHeight ?? 48,
  };
};

/** Flattens the visible hierarchy into one virtual row list. */
export function buildRowModel(
  host: VirtualHost,
  extras: {
    footers?: boolean;
    detailKeys?: ReadonlySet<Key>;
    loadingGroups?: ReadonlySet<string>;
  } = {},
): WarDataViewVirtualRow[] {
  const groups = host.getGroups();
  const rows: WarDataViewVirtualRow[] = [];
  const hidden: string[] = [];
  const siblings = new Map<string | undefined, number>();
  for (const g of groups)
    siblings.set(g.parentKey, (siblings.get(g.parentKey) ?? 0) + 1);
  const seen = new Map<string | undefined, number>();
  for (const group of groups) {
    if (group.parentKey && hidden.includes(group.parentKey)) {
      hidden.push(group.key);
      continue;
    }
    const position = (seen.get(group.parentKey) ?? 0) + 1;
    seen.set(group.parentKey, position);
    rows.push({
      kind: 'header',
      id: `h:${group.key}`,
      level: group.level,
      groupKey: group.key,
      posinset: position,
      setsize: siblings.get(group.parentKey) ?? 1,
    });
    if (isGroupCollapsed(host, group)) {
      hidden.push(group.key);
      continue;
    }
    if (!group.childCount) {
      const keys = group.keys ?? [];
      keys.forEach((itemKey, index) => {
        rows.push({
          kind: 'item',
          id: `i:${group.key}:${String(itemKey)}`,
          level: group.level + 1,
          groupKey: group.key,
          itemKey,
          posinset: index + 1,
          setsize: keys.length,
        });
        if (extras.detailKeys?.has(itemKey))
          rows.push({
            kind: 'detail',
            id: `d:${group.key}:${String(itemKey)}`,
            level: group.level + 1,
            groupKey: group.key,
            itemKey,
            posinset: 1,
            setsize: 1,
          });
      });
      if (extras.loadingGroups?.has(group.key))
        rows.push({
          kind: 'loading',
          id: `l:${group.key}`,
          level: group.level + 1,
          groupKey: group.key,
          posinset: keys.length + 1,
          setsize: keys.length + 1,
        });
    }
    if (extras.footers)
      rows.push({
        kind: 'footer',
        id: `f:${group.key}`,
        level: group.level,
        groupKey: group.key,
        posinset: 1,
        setsize: 1,
      });
  }
  return rows;
}

const heightOf = (host: VirtualHost, row: WarDataViewVirtualRow): number => {
  const cached = stateOf(host).heights.get(row.id);
  if (cached !== undefined) return cached;
  const options = optionsOf(host);
  return row.kind === 'header' || row.kind === 'footer'
    ? options.estimatedHeaderHeight
    : options.estimatedRowHeight;
};

/** Offset (px from the content start) of the row at an index. */
export function offsetOfRow(
  host: VirtualHost,
  rows: WarDataViewVirtualRow[],
  index: number,
): number {
  let offset = 0;
  for (let i = 0; i < index && i < rows.length; i++)
    offset += heightOf(host, rows[i]!);
  return offset;
}

/** Computes the slice of rows to render for a scroll position. */
export function windowRows(
  host: VirtualHost,
  rows: WarDataViewVirtualRow[],
  scrollTop: number,
  viewport: number,
): WarDataViewVirtualWindow {
  const { overscan } = optionsOf(host);
  let offset = 0;
  let first = rows.length;
  let last = rows.length;
  for (let i = 0; i < rows.length; i++) {
    const h = heightOf(host, rows[i]!);
    if (first === rows.length && offset + h > scrollTop) first = i;
    if (offset >= scrollTop + viewport) {
      last = i;
      break;
    }
    offset += h;
  }
  let start = Math.max(0, Math.min(first, rows.length) - overscan);
  let end = Math.min(rows.length, last + overscan);
  const focused = stateOf(host).focusedId;
  const focusedIndex = focused ? rows.findIndex((r) => r.id === focused) : -1;
  const keepFocus =
    focusedIndex >= 0 && (focusedIndex < start || focusedIndex >= end);
  if (keepFocus) {
    if (focusedIndex < start) start = focusedIndex;
    else end = focusedIndex + 1;
  }
  const before = offsetOfRow(host, rows, start);
  let total = before;
  let renderedSize = 0;
  for (let i = start; i < rows.length; i++) {
    const h = heightOf(host, rows[i]!);
    total += h;
    if (i < end) renderedSize += h;
  }
  return {
    start,
    end,
    before,
    after: total - before - renderedSize,
    total: rows.length,
    rows: rows.slice(start, end),
  };
}

/** Retains one row in the DOM even when it scrolls out of the window. */
export function setFocusedRow(host: object, id: string | undefined): void {
  stateOf(host).focusedId = id;
}

/**
 * Stores a measured height and returns the scroll delta that keeps the
 * viewport stable when the row sits above the first visible row.
 */
export function measureRow(
  host: object,
  id: string,
  height: number,
  aboveViewport: boolean,
  estimated: number,
): number {
  const state = stateOf(host);
  const previous = state.heights.get(id) ?? estimated;
  state.heights.set(id, height);
  return aboveViewport ? height - previous : 0;
}

export const measuredHeights = (host: object): ReadonlyMap<string, number> =>
  stateOf(host).heights;

/** Sets the height consumed by pinned group headers when scrolling to a target. */
export function setStickyOffset(host: object, px: number): void {
  stateOf(host).stickyOffset = px;
}

/** Scroll position that places a group header just under the sticky offset. */
export function scrollTopForGroup(
  host: VirtualHost,
  rows: WarDataViewVirtualRow[],
  keyPath: string[],
): number | undefined {
  const group = host
    .getGroups()
    .find((g) => g.keyPath.join('\u0000') === keyPath.join('\u0000'));
  const index = group ? rows.findIndex((r) => r.id === `h:${group.key}`) : -1;
  if (index < 0) return undefined;
  return Math.max(
    0,
    offsetOfRow(host, rows, index) - stateOf(host).stickyOffset,
  );
}

export function scrollTopForItem(
  host: VirtualHost,
  rows: WarDataViewVirtualRow[],
  itemKey: Key,
): number | undefined {
  const index = rows.findIndex(
    (r) => r.kind === 'item' && r.itemKey === itemKey,
  );
  if (index < 0) return undefined;
  return Math.max(
    0,
    offsetOfRow(host, rows, index) - stateOf(host).stickyOffset,
  );
}

/** ARIA attributes for a virtual row, reflecting the full dataset. */
export function ariaForRow(
  rows: WarDataViewVirtualRow[],
  index: number,
): Record<string, string> {
  const row = rows[index]!;
  return {
    'aria-rowindex': String(index + 1),
    'aria-posinset': String(row.posinset),
    'aria-setsize': String(row.setsize),
    'aria-level': String(row.level + 1),
  };
}

export const ariaRowCount = (rows: WarDataViewVirtualRow[]): number =>
  rows.length;

/** Emits visible-range-change only when the rendered range really changed. */
export function notifyVisibleRange(
  host: VirtualHost,
  window: WarDataViewVirtualWindow,
): void {
  const state = stateOf(host);
  const signature = `${window.start}:${window.end}:${window.total}`;
  if (state.range === signature) return;
  state.range = signature;
  host.emit('visible-range-change', {
    start: window.start,
    end: window.end,
    total: window.total,
  });
}

/** Whole pipeline: rows, scroll window and range event. */
export function virtualGroupWindow(
  host: VirtualHost,
  scrollTop: number,
  viewport: number,
): WarDataViewVirtualWindow {
  const rows = buildRowModel(host);
  const window = windowRows(host, rows, scrollTop, viewport);
  notifyVisibleRange(host, window);
  return window;
}

/** Scrolls the host's scroller so a group header lands under the sticky offset. */
export function scrollToGroup(host: VirtualHost, keyPath: string[]): void {
  const top = scrollTopForGroup(host, buildRowModel(host), keyPath);
  if (top !== undefined) host.scrollTo({ top });
}

export function scrollToItem(host: VirtualHost, itemKey: Key): void {
  const top = scrollTopForItem(host, buildRowModel(host), itemKey);
  if (top !== undefined) host.scrollTo({ top });
}

registerDataViewFeatures({
  buildRowModel,
  windowRows,
  virtualGroupWindow,
  setFocusedRow,
  measureRow,
  setStickyOffset,
  scrollToGroupVirtual: scrollToGroup,
  scrollToItemVirtual: scrollToItem,
  ariaForRow,
});
