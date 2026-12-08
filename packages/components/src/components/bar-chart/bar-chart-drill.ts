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
}

export interface DrillHost {
  drilldown: WarBarChartDrilldown | undefined;
  categoryKey: unknown;
  readonly rootData: unknown;
  emit(
    name: string,
    detail: unknown,
    options?: { cancelable: boolean },
  ): boolean;
  announce(key: string, values?: Record<string, unknown>): void;
  changed(): void;
}

export class DrillController {
  path: DrillLevel[] = [];
  loading?: string;
  failed?: unknown;
  warnings: string[] = [];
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

  /** Rows of the level on screen. */
  get data(): unknown {
    return this.path.at(-1)?.rows ?? this.roots;
  }

  private childrenOf(datum: unknown): unknown[] | undefined {
    const own = readPath(datum, this.options.childrenKey ?? 'children');
    return Array.isArray(own) && own.length ? own : undefined;
  }

  canDrill(datum: unknown): boolean {
    if (!this.enabled) return false;
    if (this.childrenOf(datum)) return true;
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

  async down(datum: unknown): Promise<boolean> {
    if (!this.enabled) return false;
    if (!this.canDrill(datum)) {
      this.host.emit('drill-through', { datum, depth: this.depth });
      return false;
    }
    const name = this.name(datum);
    const detail = { datum, category: name, depth: this.depth + 1 };
    if (
      !this.host.emit('before-drill-down', detail, { cancelable: true }) ||
      this.loading === name
    )
      return false;
    this.abort?.abort();
    this.failed = undefined;
    const key = readPath(datum, this.options.idKey ?? 'id') ?? datum;
    let rows = this.childrenOf(datum) ?? this.cache.get(key);
    if (!rows) {
      const abort = (this.abort = new AbortController());
      this.loading = name;
      this.host.announce('loading');
      this.host.changed();
      try {
        rows = await this.options.loadChildren!(datum, {
          signal: abort.signal,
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
    this.path = [...this.path, { name, datum, rows }];
    this.host.announce('drilled', { name, count: rows.length });
    this.host.changed();
    this.host.emit('drill-down', detail);
    return true;
  }

  to(depth: number): boolean {
    const next = Math.max(0, Math.min(depth, this.depth));
    this.abort?.abort();
    this.loading = this.failed = undefined;
    if (next === this.depth) {
      this.host.changed();
      return false;
    }
    const previousDepth = this.depth;
    this.path = this.path.slice(0, next);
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
