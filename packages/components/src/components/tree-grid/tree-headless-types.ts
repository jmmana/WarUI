/** Types of the headless tree grid state and its prop getters. */
export interface HeadlessOptions<T = Record<string, unknown>> {
  data: readonly T[];
  getRowId?: (row: T) => string;
  childrenField?: string;
  locale?: string;
  direction?: 'ltr' | 'rtl';
  /** Controlled expansion; omit for uncontrolled. */
  expanded?: readonly string[];
  defaultExpanded?: readonly string[];
  defaultExpandDepth?: number;
  onExpandedChange?: (expanded: string[]) => void;
  sort?: { field: string; direction: 'asc' | 'desc' } | null;
  collatorOptions?: Intl.CollatorOptions;
  messages?: Record<string, string>;
}

export interface HeadlessRow<T> {
  id: string;
  row: T;
  level: number;
  parentId: string | undefined;
  hasChildren: boolean;
  expanded: boolean;
  posinset: number;
  setsize: number;
  index: number;
}

export type Handlers = Record<string, ((event: never) => void) | undefined>;

export interface TreeGridState<T = Record<string, unknown>> {
  getVisibleRows(): HeadlessRow<T>[];
  getVirtualRange(view: {
    scrollTop: number;
    viewportHeight: number;
    rowHeight: number;
    overscan?: number;
  }): { start: number; end: number; offsetTop: number; totalHeight: number };
  getGridProps(extra?: Handlers): Record<string, unknown>;
  getRowProps(id: string, extra?: Handlers): Record<string, unknown>;
  getCellProps(
    id: string,
    column: string,
    extra?: Handlers,
  ): Record<string, unknown>;
  getToggleProps(id: string, extra?: Handlers): Record<string, unknown>;
  expand(id: string): void;
  collapse(id: string): void;
  toggle(id: string): void;
  expandAll(): void;
  collapseAll(): void;
  getExpanded(): string[];
  setSort(sort: HeadlessOptions['sort']): void;
  setLocale(locale: string): void;
  setDirection(direction: 'ltr' | 'rtl'): void;
  /** Moves the focus target; returns the id to focus, or undefined. */
  handleKeyDown(id: string, key: string): string | undefined;
  getFocusedId(): string | undefined;
  getMessage(key: string, vars?: Record<string, string | number>): string;
  subscribe(listener: () => void): () => void;
  readonly locale: string;
  readonly direction: 'ltr' | 'rtl';
}

/** The mutable state and options shared by the headless state functions. */
export interface HeadlessContext<T> {
  opts: HeadlessOptions<T>;
  locale: string;
  direction: 'ltr' | 'rtl';
  sort: HeadlessOptions['sort'];
  uncontrolled: Set<string> | undefined;
  focused: string | undefined;
  listeners: Set<() => void>;
  childrenField: string;
}
