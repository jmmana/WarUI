import type { WarDataViewItem } from './types.js';
import { childrenStateOf } from './grouplazy.js';

export type Key = string | number;

type Entry = [Key, WarDataViewItem];


export interface WarDataViewTreeData {
  /** Nested mode: the field that holds an item's child items. */
  childrenField?: string;
  /** Flat mode: the field that identifies an item. */
  idField?: string;
  /** Flat mode: the field that holds the parent's id. */
  parentIdField?: string;
  /** Marks lazy nodes that have children not loaded yet. */
  hasChildrenField?: string;
  /** Loads a lazy node's children on first expand. */
  loadChildren?: (
    item: WarDataViewItem,
    context: { signal: AbortSignal },
  ) => Promise<WarDataViewItem[]>;
  /** Cache lifetime of loaded children. Default 'session'. */
  childrenCache?: 'session' | 'none' | { ttl: number };
  /** Draws guide lines for each depth. */
  lines?: boolean;
  /** Pixels of indentation per level. Default 20. */
  indent?: number;
}

export interface WarDataViewItemToggle {
  key: Key;
  expanded: boolean;
  source: 'user' | 'api';
}

export interface WarDataViewTreeError {
  kind: 'cycle' | 'orphan';
  ids: Key[];
}


export interface TreeHost extends HTMLElement {
  treeData?: WarDataViewTreeData;
  expandedItems?: Key[];
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
  getItemByKey(key: Key): WarDataViewItem | undefined;
}


interface Decor {
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
  size: number;
  position: number;
}


const parents = new WeakMap<object, WarDataViewItem>();

export const internal = new WeakMap<object, Set<Key>>();

export const decor = new WeakMap<object, Map<Key, Decor>>();

export const parentKeys = new WeakMap<object, Map<Key, Key | null>>();

const reported = new WeakMap<object, string>();


export const expandedOf = (host: TreeHost): Set<Key> => {
  if (host.expandedItems) return new Set(host.expandedItems);
  let set = internal.get(host);
  if (!set) internal.set(host, (set = new Set()));
  return set;
};


/** Inlines nested children after their parent so every node is an item. */
export function flattenTree(
  host: TreeHost,
  rows: WarDataViewItem[],
): WarDataViewItem[] {
  const field = host.treeData?.childrenField;
  if (!field) return rows;
  const out: WarDataViewItem[] = [];
  const seen = new Set<object>();
  const visit = (item: WarDataViewItem, parent?: WarDataViewItem): void => {
    if (seen.has(item)) return;
    seen.add(item);
    if (parent) parents.set(item, parent);
    out.push(item);
    const kids = (item as Record<string, unknown>)[field];
    if (Array.isArray(kids))
      for (const kid of kids) visit(kid as WarDataViewItem, item);
  };
  for (const row of rows) visit(row);
  return out;
}


function report(host: TreeHost, error: WarDataViewTreeError): void {
  const signature = `${error.kind}:${error.ids.join(',')}`;
  if (reported.get(host)?.includes(signature)) return;
  reported.set(host, `${reported.get(host) ?? ''}|${signature}`);
  if (error.kind === 'orphan')
    console.warn(`WarDataView: orphan tree items ${error.ids.join(', ')}`);
  host.emit('tree-error', error);
}


/** Moves entries that sit in a parent cycle to the root. */
function breakCycles(
  entries: Entry[],
  parentOf: Map<Key, Key | null>,
  cyclic: Key[],
  kids: Map<Key | null, Entry[]>,
): void {
  for (const [key] of entries) {
    const chain = new Set<Key>([key]);
    let at = parentOf.get(key) ?? null;
    while (at !== null) {
      if (chain.has(at)) {
        cyclic.push(key);
        const list = kids.get(parentOf.get(key) ?? null) ?? [];
        kids.set(
          parentOf.get(key) ?? null,
          list.filter(([k]) => k !== key),
        );
        parentOf.set(key, null);
        kids.set(null, [
          ...(kids.get(null) ?? []),
          entries.find(([k]) => k === key)!,
        ]);
        break;
      }
      chain.add(at);
      at = parentOf.get(at) ?? null;
    }
  }
}

type WalkState = {
  kids: Map<Key | null, Entry[]>;
  open: ReturnType<typeof expandedOf>;
  out: Entry[];
  info: Map<Key, Decor>;
};

/** Walks entries depth first, recording each one's tree decoration. */
function walkTree(
  host: TreeHost,
  config: WarDataViewTreeData,
  state: WalkState,
  list: Entry[],
  depth: number,
): void {
  const { kids, open, out, info } = state;
  list.forEach((entry, at) => {
    const [key, item] = entry;
    const children = kids.get(key) ?? [];
    const lazy =
      !!config.hasChildrenField && item[config.hasChildrenField] === true;
    const expanded = open.has(key);
    info.set(key, {
      depth,
      hasChildren:
        children.length > 0 ||
        (lazy && childrenStateOf(host, key) !== 'empty'),
      expanded,
      size: list.length,
      position: at + 1,
    });
    out.push(entry);
    if (expanded) walkTree(host, config, state, children, depth + 1);
  });
}

/** Orders entries depth first and drops the children of collapsed nodes. */
export function treeVisible(host: TreeHost, entries: Entry[]): Entry[] {
  const config = host.treeData;
  if (!config) return entries;
  const { parentOf, cyclic, kids }: { parentOf: Map<Key, Key | null>; cyclic: Key[]; kids: Map<Key | null, Entry[]>; } = computeById(entries, config, host);
  breakCycles(entries, parentOf, cyclic, kids);
  if (cyclic.length) report(host, { kind: 'cycle', ids: cyclic });
  const open = expandedOf(host);
  const out: Entry[] = [];
  const info = new Map<Key, Decor>();
  walkTree(host, config, { kids, open, out, info }, kids.get(null) ?? [], 0);
  decor.set(host, info);
  parentKeys.set(host, parentOf);
  return out;
}

/** Computes by id for treeVisible. */
function computeById(entries: Entry[], config: WarDataViewTreeData, host: TreeHost) {
  const byId = new Map<unknown, Key>();
  const keyOf = new Map<WarDataViewItem, Key>();
  for (const [key, item] of entries) {
    keyOf.set(item, key);
    if (config.idField) byId.set(item[config.idField], key);
  }
  const parentOf = new Map<Key, Key | null>();
  const orphans: Key[] = [];
  for (const [key, item] of entries) {
    let parent: Key | undefined;
    if (config.childrenField) {
      const p = parents.get(item);
      parent = p ? keyOf.get(p) : undefined;
    } else if (config.parentIdField) {
      const pid = item[config.parentIdField];
      if (pid != null && pid !== '') {
        parent = byId.get(pid);
        if (parent === undefined) orphans.push(key);
      }
    }
    parentOf.set(key, parent ?? null);
  }
  if (orphans.length) report(host, { kind: 'orphan', ids: orphans });
  const kids = new Map<Key | null, Entry[]>();
  for (const entry of entries) {
    const parent = parentOf.get(entry[0]) ?? null;
    const list = kids.get(parent) ?? [];
    list.push(entry);
    kids.set(parent, list);
  }
  // Break cycles: a node whose ancestor chain returns to itself becomes a root.
  const cyclic: Key[] = [];
  return { parentOf, cyclic, kids };
}
