/** Drill-down of `war-bar-chart`: hierarchy, lazy children and breadcrumb. */
import { html, nothing } from 'lit';
import { readPath } from './bar-chart-layout.js';
import type { WarBarChartDrilldown } from './bar-chart-types.js';

type Row = Record<string, unknown>;

/** Builds nested rows from flat rows that point at their parent. */
export function nestRows(
  rows: readonly unknown[],
  options: WarBarChartDrilldown,
): { roots: Row[]; warnings: string[] } {
  const id = options.idKey ?? 'id';
  const parent = options.parentKey ?? 'parentId';
  const children = options.childrenKey ?? 'children';
  const warnings: string[] = [];
  const byId = new Map<unknown, Row>();
  const copies = rows.map((row) => ({ ...(row as Row) }));
  for (const row of copies) {
    if (byId.has(row[id]))
      warnings.push(`Duplicate drill id ${JSON.stringify(row[id])}`);
    else byId.set(row[id], row);
  }
  const roots: Row[] = [];
  for (const row of copies) {
    const key = row[parent];
    if (key === null || key === undefined) {
      roots.push(row);
      continue;
    }
    const owner = byId.get(key);
    if (!owner) {
      warnings.push(`Orphan parent ${JSON.stringify(key)}`);
      continue;
    }
    ((owner[children] ??= []) as Row[]).push(row);
  }
  return { roots, warnings };
}

export interface DrillLevel {
  name: string;
  datum: unknown;
  rows: unknown[];
  /** Set when a stack segment was drilled: its series key and index. */
  series?: { key: string; label: string; index: number };
  /** Rank of the first row of an Others page, for paging and crumb ranges. */
  offset?: number;
}

/** Marks the synthetic Others row; holds the ranks it stands for. */
const OTHERS = '__others';
type Others = { [OTHERS]: { from: number; to: number; offset: number } };
const isOthers = (datum: unknown): datum is Others =>
  Boolean(datum && typeof datum === 'object' && OTHERS in datum);

export interface DrillSegment {
  key: string;
  label: string;
  index: number;
}

export interface DrillHost {
  drilldown: WarBarChartDrilldown | undefined;
  categoryKey: unknown;
  valueKey?: unknown;
  readonly rootData: unknown;
  emit(
    name: string,
    detail: unknown,
    options?: { cancelable: boolean },
  ): boolean;
  announce(key: string, values?: Record<string, unknown>): void;
  changed(): void;
  /** View state kept per level, see `drilldown.preserveState`. */
  captureState?(): Record<string, unknown>;
  restoreState?(state: Record<string, unknown>, depth: number): void;
}

export class DrillController {
  path: DrillLevel[] = [];
  loading?: string;
  failed?: unknown;
  warnings: string[] = [];
  /** Which way the level on screen was just swapped; cleared after the render. */
  move?: 'down' | 'up';
  /** True while a transition plays; drill requests are ignored meanwhile. */
  transitioning = false;
  private settle?: ReturnType<typeof setTimeout>;
  private saved = new Map<number, Record<string, unknown>>();
  private cache = new Map<unknown, unknown[]>();
  private abort?: AbortController;

  constructor(private host: DrillHost) {}

  get options(): WarBarChartDrilldown {
    return this.host.drilldown ?? {};
  }

  get enabled(): boolean {
    return Boolean(this.host.drilldown && this.options.enabled !== false);
  }

  get depth(): number {
    return this.path.length;
  }

  private get roots(): unknown {
    const data = this.host.rootData;
    if (!this.enabled || !this.options.parentKey || !Array.isArray(data))
      return data;
    const { roots, warnings } = nestRows(data, this.options);
    this.warnings = warnings;
    return roots;
  }

  /** Rows of the level on screen; with `topN` the largest rows plus one Others row. */
  get data(): unknown {
    const rows = this.path.at(-1)?.rows ?? this.roots;
    const top = this.options.topN;
    return this.enabled && top && top > 0 && Array.isArray(rows)
      ? this.limit(rows, top, this.path.at(-1)?.offset ?? 0)
      : rows;
  }

  private limited?: {
    rows: unknown[];
    top: number;
    offset: number;
    out: unknown[];
  };
  private limit(rows: unknown[], top: number, offset: number): unknown[] {
    const last = this.limited;
    if (
      last &&
      last.rows === rows &&
      last.top === top &&
      last.offset === offset
    )
      return last.out;
    let out = rows;
    if (rows.length > top) {
      const key = this.host.valueKey;
      const value = typeof key === 'string' ? key : 'value';
      const amount = (row: unknown) => Number(readPath(row, value)) || 0;
      const sorted = [...rows].sort((a, b) => amount(b) - amount(a));
      const rest = sorted.slice(top);
      const from = offset + top + 1;
      const label = this.options.othersLabel ?? 'Others';
      out = [
        ...sorted.slice(0, top),
        {
          [String(this.host.categoryKey)]: label,
          [value]: rest.reduce<number>((sum, row) => sum + amount(row), 0),
          [this.options.childrenKey ?? 'children']: rest,
          [OTHERS]: {
            from,
            to: Math.min(from + top - 1, offset + rows.length),
            offset: offset + top,
          },
        },
      ];
    }
    this.limited = { rows, top, offset, out };
    return out;
  }

  private childrenOf(
    datum: unknown,
    segment?: DrillSegment,
  ): unknown[] | undefined {
    const own = readPath(datum, this.options.childrenKey ?? 'children');
    if (segment && own && typeof own === 'object' && !Array.isArray(own)) {
      const scoped = (own as Record<string, unknown>)[segment.key];
      return Array.isArray(scoped) && scoped.length ? scoped : undefined;
    }
    return Array.isArray(own) && own.length ? own : undefined;
  }

  canDrill(datum: unknown, segment?: DrillSegment): boolean {
    if (!this.enabled) return false;
    if (isOthers(datum) && this.options.othersDrillable === false) return false;
    if (this.childrenOf(datum, segment)) return true;
    const raw = readPath(datum, this.options.childrenKey ?? 'children');
    if (raw && typeof raw === 'object' && !Array.isArray(raw))
      if (segment === undefined) return Object.keys(raw).length > 0;
    return Boolean(
      this.options.loadChildren &&
      (this.options.hasChildren?.(datum) ?? this.depth < 8),
    );
  }

  private name(datum: unknown): string {
    const name = readPath(datum, this.host.categoryKey as string);
    return typeof name === 'string' || typeof name === 'number'
      ? String(name)
      : '';
  }

  /** Marks the swap and blocks input for the length of its motion. */
  private swap(move: 'down' | 'up', ms: number): void {
    this.move = move;
    if (ms <= 0) return;
    this.transitioning = true;
    clearTimeout(this.settle);
    this.settle = setTimeout(() => (this.transitioning = false), ms);
  }

  /** Milliseconds a swap lasts, from `transition`; 0 when instant. */
  get transitionMs(): number {
    const t = this.options.transition;
    if (!t || t.enabled === false || t.type === 'none') return 0;
    return (t?.duration ?? 400) + (t?.stagger ?? 0) * 8;
  }

  async down(datum: unknown, series?: DrillSegment): Promise<boolean> {
    const segment = this.options.target === 'segment' ? series : undefined;
    if (!this.enabled || this.transitioning) return false;
    if (!this.canDrill(datum, segment)) {
      this.host.emit('drill-through', { datum, depth: this.depth });
      return false;
    }
    const category = this.name(datum);
    const name = segment
      ? `${category} · ${segment.label}`
      : isOthers(datum)
        ? `${category} (${datum[OTHERS].from}-${datum[OTHERS].to})`
        : category;
    const detail = {
      datum,
      category,
      depth: this.depth + 1,
      ...(segment ? { series: segment.key } : {}),
    };
    if (
      !this.host.emit('before-drill-down', detail, { cancelable: true }) ||
      this.loading === name
    )
      return false;
    this.abort?.abort();
    this.failed = undefined;
    const own = readPath(datum, this.options.idKey ?? 'id') ?? datum;
    const key = segment ? `${String(own)}|${segment.key}` : own;
    let rows = this.childrenOf(datum, segment) ?? this.cache.get(key);
    if (!rows) {
      const abort = (this.abort = new AbortController());
      this.loading = name;
      this.host.announce('loading');
      this.host.changed();
      try {
        rows = await this.options.loadChildren!(datum, {
          signal: abort.signal,
          ...(segment ? { series: segment.key } : {}),
        });
      } catch (error) {
        if (abort.signal.aborted) return false;
        this.loading = undefined;
        this.failed = datum;
        this.host.emit('drill-error', { datum, error });
        this.host.changed();
        return false;
      }
      if (abort.signal.aborted) return false;
      if (this.options.cache !== false) this.cache.set(key, rows);
    }
    this.loading = undefined;
    if (this.options.preserveState)
      this.saved.set(this.depth, this.host.captureState?.() ?? {});
    this.swap('down', this.transitionMs);
    this.path = [
      ...this.path,
      {
        name,
        datum,
        rows,
        series: segment,
        offset: isOthers(datum) ? datum[OTHERS].offset : undefined,
      },
    ];
    if (this.options.preserveState) this.inherit();
    this.host.announce('drilled', { name, count: rows.length });
    this.host.changed();
    this.host.emit('drill-down', detail);
    return true;
  }

  /** Applies a level's saved state, or what the parent passes down; keys without a value reset. */
  private inherit(): void {
    const keys = this.options.inheritToChildren ?? [];
    const parent = this.saved.get(this.depth - 1) ?? {};
    const own = this.saved.get(this.depth);
    const carried = Object.fromEntries(
      keys.filter((k) => k in parent).map((k) => [k, parent[k]]),
    );
    this.host.restoreState?.(own ?? carried, this.depth);
  }

  to(depth: number): boolean {
    if (this.transitioning && depth < this.depth) return false;
    const next = Math.max(0, Math.min(depth, this.depth));
    this.abort?.abort();
    this.loading = this.failed = undefined;
    if (next === this.depth) {
      this.host.changed();
      return false;
    }
    const previousDepth = this.depth;
    if (this.options.preserveState)
      this.saved.set(previousDepth, this.host.captureState?.() ?? {});
    this.swap('up', this.transitionMs);
    this.path = this.path.slice(0, next);
    if (this.options.preserveState) {
      this.host.restoreState?.(this.saved.get(next) ?? {}, next);
    }
    this.host.announce('drilledUp', { name: this.path.at(-1)?.name ?? '' });
    this.host.changed();
    this.host.emit('drill-up', { previousDepth, depth: next });
    return true;
  }

  /** Drills from the root through the categories of `names`. */
  async open(names: readonly string[]): Promise<void> {
    this.to(0);
    for (const name of names) {
      const rows = this.data as unknown[];
      const datum = rows.find((row) => this.name(row) === name);
      if (!datum || !(await this.down(datum))) return;
    }
  }

  invalidate(): void {
    this.cache.clear();
  }

  /** After a data refresh, walks the same names through the new rows. */
  refresh(): void {
    let rows = this.roots as unknown[];
    const kept: DrillLevel[] = [];
    for (const level of this.path) {
      const datum = Array.isArray(rows)
        ? rows.find((row) => this.name(row) === level.name)
        : undefined;
      if (!datum) break;
      rows = this.childrenOf(datum) ?? level.rows;
      kept.push({ name: level.name, datum, rows });
    }
    this.path = kept;
  }

  render(text: (key: string) => string) {
    if (!this.enabled) return nothing;
    const root = this.options.rootLabel ?? text('all');
    const names = [root, ...this.path.map((level) => level.name)];
    const max = this.options.maxCrumbs ?? 4;
    const crumbs = names.map((name, depth) => ({ name, depth }));
    const shown =
      crumbs.length > max
        ? [crumbs[0]!, undefined, ...crumbs.slice(1 - max)]
        : crumbs;
    const parent = this.path.at(-1);
    return html`${
      this.depth && this.options.breadcrumb !== false
        ? html`<nav class="crumbs" aria-label=${text('breadcrumb')}>
            <button
              type="button"
              class="back"
              @click=${() => this.to(this.depth - 1)}
            >
              ${text('back')}
            </button>
            ${shown.map((crumb) =>
              !crumb
                ? html`<span>…</span>`
                : crumb.depth === this.depth
                  ? html`<span aria-current="location">${crumb.name}</span>`
                  : html`<button
                      type="button"
                      class="crumb"
                      @click=${() => this.to(crumb.depth)}
                    >
                      ${crumb.name}
                    </button>`,
            )}
          </nav>`
        : nothing
    }
    ${
      parent && this.options.showParent
        ? html`<p class="parent">
            ${this.options.showParent(parent.datum, parent.name)}
          </p>`
        : nothing
    }
    ${
      this.loading
        ? html`<p class="loading" role="status">
            ${text('loading')} ${this.loading}
          </p>`
        : nothing
    }
    ${
      this.failed
        ? html`<p class="load-error" role="alert">
            ${text('loadError')}
            <button
              type="button"
              class="retry"
              @click=${() => this.down(this.failed)}
            >
              ${text('retry')}
            </button>
          </p>`
        : nothing
    }`;
  }
}
