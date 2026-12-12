/**
 * Headless tree grid (A12-F20): state, visible rows, a virtual range, ARIA
 * prop getters and RTL-aware keyboard handling, with no DOM or CSS. It shares
 * the locale, collation and formatting code of the styled grid.
 */
import { treeFormat } from './tree-a11y.js';
import { TREE_MESSAGES, treeLocaleDirection } from './tree-intl.js';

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

const text = (v: unknown, fallback: string): string =>
  typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean'
    ? String(v)
    : fallback;

type Handlers = Record<string, ((event: never) => void) | undefined>;
const merge = (a: Handlers | undefined, b: Handlers): Handlers => {
  const out: Handlers = { ...a };
  for (const [k, mine] of Object.entries(b)) {
    const theirs = a?.[k];
    out[k] = theirs
      ? (e: never) => {
          theirs(e);
          if (!(e as { defaultPrevented?: boolean }).defaultPrevented)
            mine?.(e);
        }
      : mine;
  }
  return out;
};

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

/** Creates the state of a headless tree grid. */
export function createTreeGridState<T extends Record<string, unknown>>(
  options: HeadlessOptions<T>,
): TreeGridState<T> {
  const opts = { ...options };
  let locale = opts.locale ?? 'en';
  let direction = opts.direction ?? treeLocaleDirection(locale);
  let sort = opts.sort ?? null;
  let uncontrolled: Set<string> | undefined;
  let focused: string | undefined;
  const listeners = new Set<() => void>();
  const childrenField = opts.childrenField ?? 'children';
  const idOf = (row: T, path: string): string =>
    opts.getRowId?.(row) ?? text(row['id'], path);
  const notify = () => listeners.forEach((l) => l());

  const kids = (row: T): T[] => (row[childrenField] as T[] | undefined) ?? [];
  const collator = () => new Intl.Collator(locale, opts.collatorOptions);

  const ordered = (list: readonly T[]): T[] => {
    if (!sort) return [...list];
    const c = collator();
    const f = sort.field;
    const sign = sort.direction === 'desc' ? -1 : 1;
    return list
      .map((row, i) => ({ row, i }))
      .sort((a, b) => {
        const x = a.row[f];
        const y = b.row[f];
        if (x == null || y == null)
          return x == null ? (y == null ? a.i - b.i : 1) : -1;
        const r =
          typeof x === 'number' && typeof y === 'number'
            ? x - y
            : c.compare(text(x, ''), text(y, ''));
        return r * sign || a.i - b.i;
      })
      .map((e) => e.row);
  };

  const initial = (): Set<string> => {
    const out = new Set(opts.defaultExpanded ?? []);
    const depth = opts.defaultExpandDepth ?? 0;
    const walk = (list: readonly T[], level: number, path: string) =>
      list.forEach((r, i) => {
        const p = `${path}/${i}`;
        if (kids(r).length && level < depth) out.add(idOf(r, p));
        walk(kids(r), level + 1, p);
      });
    if (depth > 0) walk(opts.data, 0, '');
    return out;
  };
  const expandedSet = (): Set<string> => {
    if (opts.expanded) return new Set(opts.expanded);
    return (uncontrolled ??= initial());
  };
  const setExpanded = (next: Set<string>) => {
    if (!opts.expanded) uncontrolled = next;
    opts.onExpandedChange?.([...next]);
    notify();
  };

  const visible = (): HeadlessRow<T>[] => {
    const exp = expandedSet();
    const out: HeadlessRow<T>[] = [];
    const walk = (
      list: readonly T[],
      level: number,
      parent: string | undefined,
      path: string,
    ) => {
      const sorted = ordered(list);
      sorted.forEach((row, i) => {
        const id = idOf(row, `${path}/${i}`);
        const has = kids(row).length > 0;
        const open = has && exp.has(id);
        out.push({
          id,
          row,
          level: level + 1,
          parentId: parent,
          hasChildren: has,
          expanded: open,
          posinset: i + 1,
          setsize: sorted.length,
          index: out.length,
        });
        if (open) walk(kids(row), level + 1, id, `${path}/${i}`);
      });
    };
    walk(opts.data, 0, undefined, '');
    return out;
  };

  const find = (id: string) => visible().find((r) => r.id === id);
  const allExpandable = (): string[] => {
    const out: string[] = [];
    const walk = (list: readonly T[], path: string) =>
      list.forEach((r, i) => {
        const p = `${path}/${i}`;
        if (kids(r).length) out.push(idOf(r, p));
        walk(kids(r), p);
      });
    walk(opts.data, '');
    return out;
  };

  const api: TreeGridState<T> = {
    get locale() {
      return locale;
    },
    get direction() {
      return direction;
    },
    getVisibleRows: visible,
    getVirtualRange({ scrollTop, viewportHeight, rowHeight, overscan = 3 }) {
      const total = visible().length;
      const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
      const end = Math.min(
        total,
        Math.ceil((scrollTop + viewportHeight) / rowHeight) + overscan,
      );
      return {
        start,
        end,
        offsetTop: start * rowHeight,
        totalHeight: total * rowHeight,
      };
    },
    getGridProps: (extra) => ({
      role: 'treegrid',
      'aria-rowcount': visible().length,
      dir: direction,
      lang: locale,
      ...extra,
    }),
    getRowProps(id, extra) {
      const r = find(id);
      if (!r) return {};
      const mine: Handlers = {
        onKeyDown: (e: { key: string; preventDefault(): void }) => {
          const to = api.handleKeyDown(id, e.key);
          if (
            to !== undefined ||
            [
              'ArrowLeft',
              'ArrowRight',
              'ArrowUp',
              'ArrowDown',
              'Home',
              'End',
            ].includes(e.key)
          )
            e.preventDefault();
        },
        onFocus: () => {
          focused = id;
        },
      };
      return {
        role: 'row',
        'aria-level': r.level,
        'aria-setsize': r.setsize,
        'aria-posinset': r.posinset,
        'aria-rowindex': r.index + 1,
        'aria-expanded': r.hasChildren ? r.expanded : undefined,
        tabIndex: (focused ?? visible()[0]?.id) === id ? 0 : -1,
        'data-id': id,
        ...merge(extra, mine),
      };
    },
    getCellProps: (id, column, extra) => ({
      role: 'gridcell',
      'data-column': column,
      'data-row': id,
      ...extra,
    }),
    getToggleProps(id, extra) {
      const r = find(id);
      return {
        'aria-hidden': true,
        'data-toggle': '',
        'aria-label': api.getMessage(r?.expanded ? 'collapse' : 'expand'),
        ...merge(extra, { onClick: () => api.toggle(id) }),
      };
    },
    expand(id) {
      const s = new Set(expandedSet());
      if (!s.has(id)) setExpanded(s.add(id));
    },
    collapse(id) {
      const s = new Set(expandedSet());
      if (s.delete(id)) setExpanded(s);
    },
    toggle(id) {
      if (expandedSet().has(id)) api.collapse(id);
      else api.expand(id);
    },
    expandAll: () => setExpanded(new Set(allExpandable())),
    collapseAll: () => setExpanded(new Set()),
    getExpanded: () => [...expandedSet()],
    setSort(next) {
      sort = next ?? null;
      notify();
    },
    setLocale(next) {
      if (next === locale) return;
      locale = next;
      direction = opts.direction ?? treeLocaleDirection(next);
      notify();
    },
    setDirection(next) {
      direction = next;
      notify();
    },
    handleKeyDown(id, key) {
      const rows = visible();
      const i = rows.findIndex((r) => r.id === id);
      const r = rows[i];
      if (!r) return undefined;
      const rtl = direction === 'rtl';
      const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
      const back = rtl ? 'ArrowRight' : 'ArrowLeft';
      let to: string | undefined;
      if (key === 'ArrowDown') to = rows[i + 1]?.id;
      else if (key === 'ArrowUp') to = rows[i - 1]?.id;
      else if (key === 'Home') to = rows[0]?.id;
      else if (key === 'End') to = rows.at(-1)?.id;
      else if (key === forward) {
        if (r.hasChildren && !r.expanded) api.expand(id);
        else if (r.hasChildren) to = rows[i + 1]?.id;
      } else if (key === back) {
        if (r.hasChildren && r.expanded) api.collapse(id);
        else to = r.parentId;
      } else return undefined;
      if (to !== undefined) {
        focused = to;
        notify();
      }
      return to;
    },
    getFocusedId: () => focused,
    getMessage(key, vars = {}) {
      const t = opts.messages?.[key] ?? TREE_MESSAGES[key] ?? key;
      return treeFormat(t, vars, locale);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  void opts;
  return api;
}
