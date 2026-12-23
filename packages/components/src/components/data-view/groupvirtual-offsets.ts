import type { WarDataViewGroupOptions, WarDataViewGroupInfo } from './grouping.js';
import { isGroupCollapsed } from './groupexpand.js';

export type Key = string | number;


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


export interface VirtualHost extends HTMLElement {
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
  /** Pixels of the component's scroll content above the first row. */
  base: number;
}


const states = new WeakMap<object, State>();

/** Measured heights and scroll bookkeeping of one list. */
const getVirtualState = (host: object): State => {
  let state = states.get(host);
  if (!state)
    states.set(
      host,
      (state = { heights: new Map(), range: '', stickyOffset: 0, base: 0 }),
    );
  return state;
};


export const optionsOf = (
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
function createRowModel(
  host: VirtualHost,
  extras: {
    footers?: boolean;
    detailKeys?: ReadonlySet<Key>;
    loadingGroups?: ReadonlySet<string>;
  } = {},
  /** A caller that already has the groups on screen saves reading them again. */
  groups: WarDataViewGroupInfo[] = host.getGroups(),
): WarDataViewVirtualRow[] {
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
    handleChildCount(group, rows, extras);
  }
  return rows;
}


/** The measured height of a row, or the estimate until it is drawn. */
const getRowHeight = (host: VirtualHost, row: WarDataViewVirtualRow): number => {
  const cached = getVirtualState(host).heights.get(row.id);
  if (cached !== undefined) return cached;
  const options = optionsOf(host);
  return row.kind === 'header' || row.kind === 'footer'
    ? options.estimatedHeaderHeight
    : options.estimatedRowHeight;
};


/** Handles child count for buildRowModel. */
function handleChildCount(group: WarDataViewGroupInfo, rows: WarDataViewVirtualRow[], extras: { footers?: boolean; detailKeys?: ReadonlySet<Key>; loadingGroups?: ReadonlySet<string>; }) {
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

/** Pixels from the first row to the row at an index. */
function getRowOffset(
  host: VirtualHost,
  rows: WarDataViewVirtualRow[],
  index: number,
): number {
  let offset = 0;
  for (let i = 0; i < index && i < rows.length; i++)
    offset += getRowHeight(host, rows[i]!);
  return offset;
}

export { getVirtualState as stateOf, createRowModel as buildRowModel };

export { getRowHeight as heightOf };

export { getRowOffset as offsetOfRow };
