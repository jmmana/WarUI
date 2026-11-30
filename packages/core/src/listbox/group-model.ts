import { getPath, type OptionItem } from './options.js';

export interface GroupHeaderRow {
  type: 'header';
  /** Stable key of the group. */
  key: string;
  label: string;
  /** Options visible in the group right now. */
  count: number;
  /** Options in the group before the per-group limit. */
  total: number;
  collapsed: boolean;
  /** The group has no options (kept because it is a known group). */
  empty: boolean;
  /** The group is the fallback bucket for ungrouped items. */
  fallback: boolean;
}

export interface GroupOptionRow<T> {
  type: 'option';
  group: string;
  option: OptionItem<T>;
}

/** "Show more" row of a group that hit its limit. */
export interface GroupMoreRow {
  type: 'more';
  group: string;
  hidden: number;
}

export type GroupRow<T> = GroupHeaderRow | GroupOptionRow<T> | GroupMoreRow;

export interface CollapseStorage {
  load(): readonly string[] | undefined;
  save(collapsed: readonly string[]): void;
}

export interface GroupModelConfig<T> {
  /** A field path (`'country.name'`) or a function. Undefined or empty means ungrouped. */
  groupBy: string | ((item: T) => string | null | undefined);
  /** Explicit order of group keys; unlisted groups follow in order of appearance. */
  groupOrder?: readonly string[] | ((a: string, b: string) => number);
  /** Sort within each group. Default: keep the incoming (ranked) order. */
  sortWithin?: (a: OptionItem<T>, b: OptionItem<T>) => number;
  /** Header for ungrouped items; they go last. `false` hides ungrouped items. Default `'Other'`. */
  fallbackGroup?: string | false;
  /** Display label for a group key. */
  groupLabel?: (key: string) => string;
  /** Groups that always get a header, even with no matches (see `showEmptyGroups`). */
  knownGroups?: readonly string[];
  /** Show headers of known groups that have no matches. Default `false`. */
  showEmptyGroups?: boolean;
  /** Maximum options per group; extra ones sit behind a "more" row. */
  maxPerGroup?: number;
  collapsible?: boolean;
  /** `'all'`, `'none'` (default) or explicit keys. */
  initialCollapsed?: 'all' | 'none' | readonly string[];
  /** Persist the collapsed keys (for example in `localStorage`). */
  storage?: CollapseStorage;
  /** Expand collapsed groups that have matches while a query is typed. Default `true`. */
  autoExpandOnMatch?: boolean;
}

const FALLBACK_KEY = '\u0000fallback';

/**
 * Turns a flat list of options into grouped rows (headers, options, "more" rows) and keeps the
 * collapse and limit state. Headers are never focusable: {@link move} walks options only.
 */
export class GroupModel<T> {
  private config: GroupModelConfig<T>;
  private collapsed = new Set<string>();
  private expandedMore = new Set<string>();
  private overrides = new Set<string>();
  private source: readonly OptionItem<T>[] = [];
  private query = '';
  private built: GroupRow<T>[] = [];
  private hasSaved = false;

  constructor(config: GroupModelConfig<T>) {
    this.config = config;
    const saved = config.storage?.load();
    if (saved) {
      this.collapsed = new Set(saved);
      this.hasSaved = true;
    }
  }

  get rows(): readonly GroupRow<T>[] {
    return this.built;
  }

  /** The options currently reachable by keyboard: not collapsed, not behind "more". */
  get options(): readonly OptionItem<T>[] {
    const out: OptionItem<T>[] = [];
    for (const row of this.built)
      if (row.type === 'option') out.push(row.option);
    return out;
  }

  get collapsedKeys(): readonly string[] {
    return [...this.collapsed];
  }

  update(config: Partial<GroupModelConfig<T>>): void {
    this.config = { ...this.config, ...config };
    this.build();
  }

  /** Sets the (filtered, ranked) options and the query, then rebuilds the rows. */
  setItems(
    options: readonly OptionItem<T>[],
    query = '',
  ): readonly GroupRow<T>[] {
    this.source = options;
    this.query = query.trim();
    this.overrides.clear();
    this.build();
    return this.built;
  }

  isCollapsed(key: string): boolean {
    return this.collapsed.has(key);
  }

  toggle(key: string): void {
    if (this.collapsed.has(key)) this.expand(key);
    else this.collapse(key);
  }

  collapse(key: string): void {
    if (this.config.collapsible === false) return;
    this.collapsed.add(key);
    this.overrides.add(key);
    this.persist();
    this.build();
  }

  expand(key: string): void {
    this.collapsed.delete(key);
    this.overrides.add(key);
    this.persist();
    this.build();
  }

  expandAll(): void {
    this.collapsed.clear();
    this.persist();
    this.build();
  }

  collapseAll(): void {
    if (this.config.collapsible === false) return;
    for (const row of this.built)
      if (row.type === 'header') this.collapsed.add(row.key);
    this.persist();
    this.build();
  }

  /** Reveals every option of a group that was cut by `maxPerGroup`. */
  showMore(key: string): void {
    this.expandedMore.add(key);
    this.build();
  }

  /**
   * Keyboard step over options only, skipping headers, "more" rows and collapsed groups.
   * `from` is a row index (or `undefined` for no active option). Returns the new row index.
   */
  move(
    from: number | undefined,
    direction: 1 | -1,
    wrap = true,
  ): number | undefined {
    const indices = this.built.flatMap((row, index) =>
      row.type === 'option' ? [index] : [],
    );
    if (indices.length === 0) return undefined;
    const at = from === undefined ? -1 : indices.indexOf(from);
    if (at === -1)
      return direction === 1 ? indices[0] : indices[indices.length - 1];
    const next = at + direction;
    if (next >= 0 && next < indices.length) return indices[next];
    if (!wrap) return from;
    return direction === 1 ? indices[0] : indices[indices.length - 1];
  }

  /** The group key of the option at a row index. */
  groupAt(row: number): string | undefined {
    const entry = this.built[row];
    return entry && entry.type !== 'header' ? entry.group : undefined;
  }

  private keyOf(item: T): string | undefined {
    const { groupBy } = this.config;
    const raw =
      typeof groupBy === 'function' ? groupBy(item) : getPath(item, groupBy);
    if (raw === undefined || raw === null) return undefined;
    // Group keys are primitives; objects are ignored rather than stringified.
    if (
      typeof raw !== 'string' &&
      typeof raw !== 'number' &&
      typeof raw !== 'boolean'
    ) {
      return undefined;
    }
    const key = String(raw);
    return key === '' ? undefined : key;
  }

  private build(): void {
    const { config } = this;
    const fallback =
      config.fallbackGroup === undefined ? 'Other' : config.fallbackGroup;
    const buckets = new Map<string, OptionItem<T>[]>();
    const appearance: string[] = [];
    const add = (key: string, option?: OptionItem<T>): void => {
      let list = buckets.get(key);
      if (!list) {
        list = [];
        buckets.set(key, list);
        appearance.push(key);
      }
      if (option) list.push(option);
    };
    for (const option of this.source) {
      const key = this.keyOf(option.item);
      if (key === undefined) {
        if (fallback !== false) add(FALLBACK_KEY, option);
      } else add(key, option);
    }
    if (config.showEmptyGroups)
      for (const key of config.knownGroups ?? []) add(key);
    const keys = this.orderKeys(appearance);
    const rows: GroupRow<T>[] = [];
    for (const key of keys) {
      const all = [...(buckets.get(key) ?? [])];
      if (config.sortWithin) all.sort(config.sortWithin);
      const isFallback = key === FALLBACK_KEY;
      const empty = all.length === 0;
      if (empty && !config.showEmptyGroups) continue;
      this.applyInitial(key);
      const collapsed =
        this.collapsed.has(key) && !this.shouldAutoExpand(key, all.length);
      const limit = config.maxPerGroup;
      const limited =
        limit !== undefined &&
        !this.expandedMore.has(key) &&
        all.length > limit;
      const visible = limited ? all.slice(0, Math.max(0, limit)) : all;
      rows.push({
        type: 'header',
        key,
        label: isFallback
          ? String(fallback)
          : (config.groupLabel?.(key) ?? key),
        count: collapsed ? 0 : visible.length,
        total: all.length,
        collapsed,
        empty,
        fallback: isFallback,
      });
      if (collapsed) continue;
      for (const option of visible)
        rows.push({ type: 'option', group: key, option });
      if (limited)
        rows.push({
          type: 'more',
          group: key,
          hidden: all.length - visible.length,
        });
    }
    this.built = rows;
  }

  private orderKeys(appearance: readonly string[]): string[] {
    const { groupOrder } = this.config;
    const normal = appearance.filter((k) => k !== FALLBACK_KEY);
    let ordered: string[];
    if (typeof groupOrder === 'function')
      ordered = [...normal].sort(groupOrder);
    else if (groupOrder) {
      const rank = (k: string): number => {
        const i = groupOrder.indexOf(k);
        return i === -1 ? Number.MAX_SAFE_INTEGER : i;
      };
      ordered = normal
        .map((key, index) => ({ key, index }))
        .sort((a, b) => rank(a.key) - rank(b.key) || a.index - b.index)
        .map((entry) => entry.key);
    } else ordered = normal;
    return appearance.includes(FALLBACK_KEY)
      ? [...ordered, FALLBACK_KEY]
      : ordered;
  }

  private initialApplied = new Set<string>();

  /** The initial collapse state applies once per group, unless a saved state exists. */
  private applyInitial(key: string): void {
    if (this.initialApplied.has(key)) return;
    this.initialApplied.add(key);
    if (this.hasSaved) return;
    const initial = this.config.initialCollapsed ?? 'none';
    if (initial === 'all' || (initial !== 'none' && initial.includes(key))) {
      this.collapsed.add(key);
    }
  }

  private shouldAutoExpand(key: string, count: number): boolean {
    return (
      this.query !== '' &&
      count > 0 &&
      this.config.autoExpandOnMatch !== false &&
      !this.overrides.has(key)
    );
  }

  private persist(): void {
    this.config.storage?.save([...this.collapsed]);
  }
}
