import {
  createVirtualizer,
  type WarRangeChangeDetail,
  type WarVirtualizer,
  type WarVirtualizerScrollElement,
} from './virtual-scroller-core.js';

/**
 * Integration recipes (A13): a two-axis table, a combobox listbox and a tree,
 * all built on the headless core and free of any framework.
 */

// ------------------------------------------------------------- F16: grid

export interface WarVirtualGridOptions {
  rows: number;
  columns: number;
  rowHeight: number;
  columnWidth: number;
  overscan?: number;
  /** Columns that never leave the first screen position. */
  pinnedColumns?: number;
  virtualColumns?: boolean;
  /** Rows taken by sticky headers; aria-rowindex starts after them. */
  headerRows?: number;
  getScrollElement: () => WarVirtualizerScrollElement | null;
}

export interface WarVirtualGridCell {
  row: number;
  column: number;
  ariaRowIndex: number;
  ariaColIndex: number;
  pinned: boolean;
}

export interface WarVirtualGridAria {
  role: 'grid';
  'aria-rowcount': number;
  'aria-colcount': number;
}

export interface WarVirtualGrid {
  rowVirtualizer: WarVirtualizer;
  columnVirtualizer: WarVirtualizer;
  aria(): WarVirtualGridAria;
  /** Every cell to mount: the window, the pinned columns and the focus. */
  cells(): WarVirtualGridCell[];
  /** The upper bound of the DOM cell count. */
  cellBudget(): number;
  setFocus(row: number, column: number): void;
  /** Moves the focus by a key and scrolls the right axis. */
  navigate(key: string): Promise<{ row: number; column: number }>;
  destroy(): void;
}

/** Composes a row and a column virtualizer into one grid. */
export function createWarVirtualGrid(
  opts: WarVirtualGridOptions,
): WarVirtualGrid {
  const overscan = opts.overscan ?? 2;
  const pinned = Math.min(opts.pinnedColumns ?? 0, opts.columns);
  const header = opts.headerRows ?? 1;
  const rowVirtualizer = createVirtualizer({
    count: opts.rows,
    estimateSize: opts.rowHeight,
    overscan,
    getScrollElement: opts.getScrollElement,
  });
  const columnVirtualizer = createVirtualizer({
    count: opts.columns,
    estimateSize: opts.columnWidth,
    overscan,
    horizontal: true,
    getScrollElement: opts.getScrollElement,
  });
  let focus = { row: 0, column: 0 };
  const cell = (row: number, column: number): WarVirtualGridCell => ({
    row,
    column,
    ariaRowIndex: row + 1 + header,
    ariaColIndex: column + 1,
    pinned: column < pinned,
  });
  const columnsToMount = (): number[] => {
    const set = new Set<number>();
    for (let c = 0; c < pinned; c++) set.add(c);
    if (opts.virtualColumns === false) {
      for (let c = 0; c < opts.columns; c++) set.add(c);
    } else {
      for (const v of columnVirtualizer.getVirtualItems()) set.add(v.index);
      set.add(focus.column);
    }
    return [...set].sort((a, b) => a - b);
  };
  const grid: WarVirtualGrid = {
    rowVirtualizer,
    columnVirtualizer,
    aria: () => ({
      role: 'grid',
      'aria-rowcount': opts.rows + header,
      'aria-colcount': opts.columns,
    }),
    cells() {
      const rows = new Set(
        rowVirtualizer.getVirtualItems().map((v) => v.index),
      );
      rows.add(focus.row);
      const columns = columnsToMount();
      const out: WarVirtualGridCell[] = [];
      for (const r of [...rows].sort((a, b) => a - b))
        for (const c of columns) out.push(cell(r, c));
      return out;
    },
    cellBudget() {
      const viewRows = Math.ceil(
        (rowVirtualizer.getViewportSize() || 0) / opts.rowHeight,
      );
      const viewColumns = Math.ceil(
        (columnVirtualizer.getViewportSize() || 0) / opts.columnWidth,
      );
      // One extra row and column for the focused cell kept mounted.
      return (
        (viewRows + 2 * overscan + 2) *
        (viewColumns + 2 * overscan + 2 + pinned)
      );
    },
    setFocus(row, column) {
      focus = { row, column };
    },
    async navigate(key) {
      const next = { ...focus };
      const page = Math.max(
        1,
        Math.floor(
          (rowVirtualizer.getViewportSize() || opts.rowHeight) / opts.rowHeight,
        ),
      );
      if (key === 'ArrowDown') next.row++;
      else if (key === 'ArrowUp') next.row--;
      else if (key === 'ArrowRight') next.column++;
      else if (key === 'ArrowLeft') next.column--;
      else if (key === 'PageDown') next.row += page;
      else if (key === 'PageUp') next.row -= page;
      else if (key === 'Home') next.column = 0;
      else if (key === 'End') next.column = opts.columns - 1;
      next.row = Math.min(opts.rows - 1, Math.max(0, next.row));
      next.column = Math.min(opts.columns - 1, Math.max(0, next.column));
      if (next.row !== focus.row)
        await rowVirtualizer.scrollToIndex(next.row, { align: 'auto' });
      // A pinned column is always on screen, so it never scrolls the axis.
      if (next.column !== focus.column && next.column >= pinned)
        await columnVirtualizer.scrollToIndex(next.column, { align: 'auto' });
      focus = next;
      return { ...focus };
    },
    destroy() {
      rowVirtualizer.destroy();
      columnVirtualizer.destroy();
    },
  };
  return grid;
}

// ---------------------------------------------------------- F17: listbox

export interface WarVirtualListboxOptions {
  options: readonly string[];
  optionHeight: number;
  overscan?: number;
  idPrefix?: string;
  getScrollElement: () => WarVirtualizerScrollElement | null;
}

export interface WarVirtualListboxOption {
  /** Index in the filtered list. */
  index: number;
  /** Index in the full list. */
  source: number;
  label: string;
  id: string;
  selected: boolean;
  active: boolean;
  ariaSetSize: number;
  ariaPosInSet: number;
}

export interface WarVirtualListbox {
  virtualizer: WarVirtualizer;
  filter(text: string): void;
  getFilteredCount(): number;
  setSelected(source: number | null): void;
  /** Opens: aligns the selected option to the centre. */
  open(): Promise<void>;
  setActive(index: number): Promise<void>;
  move(key: string): Promise<number>;
  /** The options to mount; the active one is always among them. */
  options(): WarVirtualListboxOption[];
  /** The id for aria-activedescendant. */
  activeDescendant(): string | null;
  destroy(): void;
}

/** Virtualizes a select listbox and keeps the active option mounted. */
export function createWarVirtualListbox(
  opts: WarVirtualListboxOptions,
): WarVirtualListbox {
  const prefix = opts.idPrefix ?? 'war-option';
  let filtered: number[] = opts.options.map((_, i) => i);
  let selected: number | null = null;
  let active = 0;
  const virtualizer = createVirtualizer({
    count: filtered.length,
    estimateSize: opts.optionHeight,
    overscan: opts.overscan ?? 3,
    getScrollElement: opts.getScrollElement,
  });
  const build = (index: number): WarVirtualListboxOption => {
    const source = filtered[index] ?? 0;
    return {
      index,
      source,
      label: opts.options[source] ?? '',
      id: `${prefix}-${source}`,
      selected: source === selected,
      active: index === active,
      ariaSetSize: filtered.length,
      ariaPosInSet: index + 1,
    };
  };
  return {
    virtualizer,
    filter(text) {
      const needle = text.trim().toLowerCase();
      filtered = [];
      for (let i = 0; i < opts.options.length; i++)
        if (!needle || (opts.options[i] ?? '').toLowerCase().includes(needle))
          filtered.push(i);
      active = 0;
      virtualizer.setOptions({ count: filtered.length });
      void virtualizer.scrollToOffset(0);
    },
    getFilteredCount: () => filtered.length,
    setSelected(source) {
      selected = source;
    },
    async open() {
      const at = selected === null ? -1 : filtered.indexOf(selected);
      if (at < 0) return;
      active = at;
      await virtualizer.scrollToIndex(at, { align: 'center' });
    },
    async setActive(index) {
      active = Math.min(filtered.length - 1, Math.max(0, index));
      await virtualizer.scrollToIndex(active, { align: 'auto' });
    },
    async move(key) {
      const page = Math.max(
        1,
        Math.floor(virtualizer.getViewportSize() / opts.optionHeight),
      );
      const deltas: Record<string, number> = {
        ArrowDown: 1,
        ArrowUp: -1,
        PageDown: page,
        PageUp: -page,
      };
      let next = active + (deltas[key] ?? 0);
      if (key === 'Home') next = 0;
      if (key === 'End') next = filtered.length - 1;
      await this.setActive(next);
      return active;
    },
    options() {
      const indices = new Set(
        virtualizer.getVirtualItems().map((v) => v.index),
      );
      if (filtered.length) indices.add(active);
      return [...indices].sort((a, b) => a - b).map(build);
    },
    activeDescendant() {
      return filtered.length ? build(active).id : null;
    },
    destroy: () => virtualizer.destroy(),
  };
}

// ------------------------------------------------------------- F18: tree

export interface WarTreeNode {
  key: string;
  label: string;
  children?: WarTreeNode[];
  /** Children come from a loader the first time the node opens. */
  lazy?: boolean;
}

export interface WarFlatTreeNode {
  key: string;
  label: string;
  level: number;
  parent: string | null;
  expandable: boolean;
  expanded: boolean;
  setSize: number;
  posInSet: number;
}

/** Flattens the visible nodes; ARIA numbers are relative to the siblings. */
export function flattenWarTreeVisible(
  roots: readonly WarTreeNode[],
  expanded: ReadonlySet<string>,
): WarFlatTreeNode[] {
  const out: WarFlatTreeNode[] = [];
  const walk = (
    nodes: readonly WarTreeNode[],
    level: number,
    parent: string | null,
  ): void => {
    nodes.forEach((node, i) => {
      const expandable = Boolean(node.children?.length || node.lazy);
      const open = expandable && expanded.has(node.key);
      out.push({
        key: node.key,
        label: node.label,
        level,
        parent,
        expandable,
        expanded: open,
        setSize: nodes.length,
        posInSet: i + 1,
      });
      if (open && node.children) walk(node.children, level + 1, node.key);
    });
  };
  walk(roots, 1, null);
  return out;
}

export interface WarVirtualTreeOptions {
  roots: WarTreeNode[];
  rowHeight: number;
  overscan?: number;
  expanded?: Iterable<string>;
  /** Loads the children of a lazy node. */
  loadChildren?: (node: WarTreeNode) => Promise<WarTreeNode[]>;
  onExpandChange?: (keys: string[]) => void;
  getScrollElement: () => WarVirtualizerScrollElement | null;
}

export interface WarVirtualTree {
  virtualizer: WarVirtualizer;
  flat(): WarFlatTreeNode[];
  /** How many times the array was rebuilt; unchanged input is memoized. */
  flattenCount(): number;
  expandedKeys(): string[];
  /** Toggles a node; the node under the anchor stays where it is. */
  toggle(key: string): Promise<void>;
  expandAll(): void;
  collapseAll(): void;
  /** Opens the ancestors, waits for lazy loads, then scrolls to the node. */
  scrollToKey(key: string): Promise<boolean>;
  /** Focus moves to the parent when the focused node's branch collapses. */
  focusAfterCollapse(focused: string, collapsed: string): string;
  destroy(): void;
}

const findPath = (
  nodes: readonly WarTreeNode[],
  key: string,
  path: WarTreeNode[] = [],
): WarTreeNode[] | null => {
  for (const node of nodes) {
    if (node.key === key) return [...path, node];
    const hit = node.children && findPath(node.children, key, [...path, node]);
    if (hit) return hit;
  }
  return null;
};

const lazyAncestor = (
  nodes: readonly WarTreeNode[],
  key: string,
): WarTreeNode | null => {
  for (const node of nodes) {
    if (node.lazy && !node.children && key.startsWith(`${node.key}/`))
      return node;
    const hit = node.children && lazyAncestor(node.children, key);
    if (hit) return hit;
  }
  return null;
};

/** Virtualizes a tree through its flattened visible nodes. */
export function createWarVirtualTree(
  opts: WarVirtualTreeOptions,
): WarVirtualTree {
  const expanded = new Set<string>(opts.expanded ?? []);
  let cache: WarFlatTreeNode[] | null = null;
  let flattens = 0;
  const flat = (): WarFlatTreeNode[] => {
    if (!cache) {
      flattens++;
      cache = flattenWarTreeVisible(opts.roots, expanded);
    }
    return cache;
  };
  const virtualizer = createVirtualizer({
    count: flat().length,
    estimateSize: opts.rowHeight,
    overscan: opts.overscan ?? 3,
    getItemKey: (i) => flat()[i]?.key ?? i,
    getScrollElement: opts.getScrollElement,
  });
  const apply = (anchorKey?: string): void => {
    const before = anchorKey
      ? flat().findIndex((n) => n.key === anchorKey)
      : -1;
    const offset = virtualizer.getScrollOffset();
    cache = null;
    virtualizer.setOptions({ count: flat().length });
    if (before >= 0) {
      const after = flat().findIndex((n) => n.key === anchorKey);
      // The anchor keeps its pixel position when rows appear above it.
      if (after >= 0 && after !== before)
        void virtualizer.scrollToOffset(
          offset + (after - before) * opts.rowHeight,
        );
    }
    opts.onExpandChange?.([...expanded]);
  };
  const allKeys = (nodes: readonly WarTreeNode[], into: string[]): string[] => {
    for (const node of nodes)
      if (node.children?.length) {
        into.push(node.key);
        allKeys(node.children, into);
      }
    return into;
  };
  const anchorOf = (): string | undefined => {
    const first = Math.floor(virtualizer.getScrollOffset() / opts.rowHeight);
    return flat()[first]?.key;
  };
  return {
    virtualizer,
    flat,
    flattenCount: () => flattens,
    expandedKeys: () => [...expanded],
    async toggle(key) {
      const path = findPath(opts.roots, key);
      const node = path?.[path.length - 1];
      if (!node) return;
      const anchor = anchorOf();
      if (expanded.has(key)) expanded.delete(key);
      else {
        if (node.lazy && !node.children && opts.loadChildren)
          node.children = await opts.loadChildren(node);
        expanded.add(key);
      }
      apply(anchor);
    },
    expandAll() {
      for (const key of allKeys(opts.roots, [])) expanded.add(key);
      apply();
    },
    collapseAll() {
      expanded.clear();
      apply();
    },
    async scrollToKey(key) {
      let path = findPath(opts.roots, key);
      // A lazy ancestor holds the target's key as a prefix; load it, look again.
      for (let guard = 0; !path && guard < 32; guard++) {
        const lazy = lazyAncestor(opts.roots, key);
        if (!lazy || !opts.loadChildren) return false;
        lazy.children = await opts.loadChildren(lazy);
        path = findPath(opts.roots, key);
      }
      if (!path) return false;
      for (const node of path.slice(0, -1)) {
        if (node.lazy && !node.children && opts.loadChildren)
          node.children = await opts.loadChildren(node);
        expanded.add(node.key);
      }
      apply();
      const at = flat().findIndex((n) => n.key === key);
      if (at < 0) return false;
      await virtualizer.scrollToIndex(at, { align: 'center' });
      return true;
    },
    focusAfterCollapse(focused, collapsed) {
      const path = findPath(opts.roots, focused) ?? [];
      return path.slice(0, -1).some((n) => n.key === collapsed)
        ? collapsed
        : focused;
    },
    destroy: () => virtualizer.destroy(),
  };
}

// -------------------------------------------------------- F15: parity

export interface WarConformanceScenario {
  id: string;
  count: number;
  estimateSize: number;
  overscan: number;
  viewport: number;
  offset: number;
}

/** At least 50 scenarios, built from fixed seeds so every run is the same. */
export function warConformanceScenarios(): WarConformanceScenario[] {
  const out: WarConformanceScenario[] = [];
  const counts = [0, 1, 10, 100, 10000, 1000000];
  const sizes = [24, 32, 48];
  const overscans = [0, 3, 20];
  let n = 0;
  for (const count of counts)
    for (const estimateSize of sizes)
      for (const overscan of overscans) {
        const viewport = 200 + (n % 4) * 150;
        const max = Math.max(0, count * estimateSize - viewport);
        out.push({
          id: `scenario-${String(++n).padStart(2, '0')}`,
          count,
          estimateSize,
          overscan,
          viewport,
          offset: Math.floor((max * ((n * 37) % 100)) / 100),
        });
      }
  return out;
}

/** A range as a comparable string, so any difference stands out. */
export const warRangeKey = (range: WarRangeChangeDetail): string =>
  `${range.start}-${range.end}/${range.visibleStart}-${range.visibleEnd}`;

export interface WarParityRow {
  scenario: string;
  keys: Record<string, string>;
  diverged: boolean;
}

/** Runs every adapter on the same input and reports where they differ. */
export function compareWarAdapters(
  adapters: Record<
    string,
    (scenario: WarConformanceScenario) => WarRangeChangeDetail
  >,
  scenarios: readonly WarConformanceScenario[] = warConformanceScenarios(),
): WarParityRow[] {
  return scenarios.map((scenario) => {
    const keys: Record<string, string> = {};
    for (const [name, run] of Object.entries(adapters))
      keys[name] = warRangeKey(run(scenario));
    return {
      scenario: scenario.id,
      keys,
      diverged: new Set(Object.values(keys)).size > 1,
    };
  });
}

/** The published parity matrix: every intentional difference, by adapter. */
export const warParityMatrix: Record<string, Record<string, string>> = {
  element: { events: 'CustomEvent, composed', cleanup: 'disconnectedCallback' },
  react: { events: 'callbacks', cleanup: 'ref callback and effect cleanup' },
  angular: { events: 'outputs and signals', cleanup: 'ngOnDestroy' },
  vue: { events: 'emits', cleanup: 'onScopeDispose' },
  svelte: { events: 'callback props', cleanup: 'action destroy' },
  solid: { events: 'callbacks', cleanup: 'onCleanup' },
};
