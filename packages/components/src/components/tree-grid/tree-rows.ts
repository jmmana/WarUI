/**
 * Aggregation, summaries and row features of war-tree-grid (A08): parent
 * rollups, footer and summary rows, pinned rows, path numbering, conditional
 * styling, row templates, detail panels, tooltips and server aggregates.
 */
import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { nodeState, treeRead, TreeNode, type TreeRow } from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';

export type TreeAggregateName = 'sum' | 'avg' | 'min' | 'max' | 'count';
export interface TreeAggregateContext {
  values: unknown[];
  nodes: TreeNode[];
  parent: TreeNode | undefined;
  column: TreeColumnDef;
}
export type TreeAggregateFn = (context: TreeAggregateContext) => unknown;
export interface TreeAggregateResult {
  value: unknown;
  fn: string;
  count: number;
  nulls: number;
  inputs: { id: string; value: unknown }[];
  source: 'client' | 'server';
  error?: string;
  explain?: string;
  mismatch?: { client: unknown; server: unknown };
  stale?: boolean;
}
export interface TreeSummaryRow {
  id: string;
  label: string;
  aggregates: Record<string, string | TreeAggregateFn>;
}
export interface TreeRowNumbersOptions {
  mode?: 'path' | 'flat' | 'none';
  separator?: string;
  startAt?: number;
  basis?: 'visible' | 'source';
}
export interface TreeCellRuleContext {
  value: unknown;
  row: unknown;
  node: TreeNode;
  isAggregate: boolean;
  level: number;
  column: TreeColumnDef;
}
export interface TreeRowRuleContext {
  row: unknown;
  node: TreeNode;
  level: number;
  isParent: boolean;
}
export interface TreeRowTemplateContext extends TreeRowRuleContext {
  aggregates: Record<string, unknown>;
  [key: string]: unknown;
}
export interface TreeDetailPanelOptions {
  template?: (row: unknown, node: TreeNode, data?: unknown) => TemplateResult;
  height?: 'auto' | number;
  enabled?: (row: unknown) => boolean;
  multiple?: boolean;
  loadData?: (row: unknown) => Promise<unknown>;
  nestedGridOptions?: Record<string, unknown>;
  cache?: boolean;
}
export interface TreeAggregateTooltipOptions {
  enabled?: boolean;
  topN?: number;
  showFormula?: boolean;
}
export interface TreeAggregateInfo {
  fn: string;
  value: unknown;
  count: number;
  nulls: number;
  top: { id: string; value: unknown }[];
  formula: string;
  source: 'client' | 'server';
  explain?: string;
}

export interface TreeRowsProps {
  aggregateOnFiltered?: boolean;
  aggregateLabelMode?: 'none' | 'prefix' | 'tooltip';
  aggregateSource?: 'client' | 'server' | 'auto';
  aggregateTolerance?: number;
  aggregateTooltip?: TreeAggregateTooltipOptions;
  footerLabel?: string;
  summaryRows?: readonly TreeSummaryRow[];
  summaryPosition?: 'top' | 'bottom';
  pinnedTopRows?: readonly unknown[];
  pinnedBottomRows?: readonly unknown[];
  pinnedRowsInTotals?: boolean;
  rowNumbers?: TreeRowNumbersOptions;
  rowClassRules?: Record<string, (context: TreeRowRuleContext) => boolean>;
  rowStyle?: (
    context: TreeRowRuleContext,
  ) => Record<string, string> | undefined;
  rowDescription?: (context: TreeRowRuleContext) => string | undefined;
  levelClasses?: readonly string[];
  rowTemplate?:
    | ((context: TreeRowTemplateContext) => TemplateResult | undefined)
    | Record<string, (context: TreeRowTemplateContext) => TemplateResult>;
  rowTemplateSelector?: (node: TreeNode) => string | undefined;
  templateContext?: Record<string, unknown>;
  detailPanel?: TreeDetailPanelOptions;
  spanRespectsPinning?: boolean;
  fullWidthParentRows?: boolean | ((node: TreeNode) => boolean);
  fullWidthTemplate?: (
    context: TreeRowTemplateContext,
  ) => TemplateResult | string;
  rowTooltip?: (row: unknown) => string | undefined;
  tooltipShowDelay?: number;
  tooltipOnOverflowOnly?: boolean;
}

const registry = new Map<string, TreeAggregateFn>();
/** Registers a named aggregate usable from any column. */
export function registerTreeAggregate(name: string, fn: TreeAggregateFn): void {
  registry.set(name, fn);
}

const NAMES: Record<string, [string, string, string]> = {
  sum: ['Sum', 'summed', 'Σ'],
  avg: ['Average', 'averaged', 'avg'],
  min: ['Minimum', 'minimum', 'min'],
  max: ['Maximum', 'maximum', 'max'],
  count: ['Count', 'counted', '#'],
};
const isNum = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v);
const absent = (v: unknown): boolean =>
  v === null ||
  v === undefined ||
  (typeof v === 'number' && Number.isNaN(v)) ||
  (v instanceof Date && Number.isNaN(v.getTime()));
const orderKey = (v: unknown): number | string =>
  v instanceof Date ? v.getTime() : isNum(v) ? v : String(v);

type Spec = string | TreeAggregateFn | ((rows: readonly unknown[]) => unknown);

/** Everything the grid draws beyond plain cells. */
export class TreeRows {
  static properties: PropertyDeclarations = {
    aggregateOnFiltered: { attribute: 'aggregate-on-filtered', type: Boolean },
    aggregateLabelMode: { attribute: 'aggregate-label-mode' },
    aggregateSource: { attribute: 'aggregate-source' },
    aggregateTolerance: { attribute: 'aggregate-tolerance', type: Number },
    aggregateTooltip: { attribute: false },
    footerLabel: { attribute: 'footer-label' },
    summaryRows: { attribute: false },
    summaryPosition: { attribute: 'summary-position' },
    pinnedTopRows: { attribute: false },
    pinnedBottomRows: { attribute: false },
    pinnedRowsInTotals: { attribute: 'pinned-rows-in-totals', type: Boolean },
    rowNumbers: { attribute: false },
    rowClassRules: { attribute: false },
    rowStyle: { attribute: false },
    rowDescription: { attribute: false },
    levelClasses: { attribute: false },
    rowTemplate: { attribute: false },
    rowTemplateSelector: { attribute: false },
    templateContext: { attribute: false },
    detailPanel: { attribute: false },
    spanRespectsPinning: { attribute: 'span-respects-pinning', type: Boolean },
    fullWidthParentRows: { attribute: false },
    fullWidthTemplate: { attribute: false },
    rowTooltip: { attribute: false },
    tooltipShowDelay: { attribute: 'tooltip-show-delay', type: Number },
    tooltipOnOverflowOnly: {
      attribute: 'tooltip-on-overflow-only',
      type: Boolean,
    },
  };

  private cacheKey = '';
  private memo = new Map<string, TreeAggregateResult | undefined>();
  private warned = new Set<string>();
  private mismatchSeen = new Set<string>();
  private prevValues = new Map<string, unknown>();
  readonly flash = new Set<string>();
  private numbers: Map<string, string> | undefined;
  private tplCache = new WeakMap<
    TreeNode,
    { rev: number; key: string | undefined }
  >();
  private merged = new Map<string, { role: 'first' | 'cont'; n: number }>();
  readonly detailOpen = new Set<string>();
  private detailState = new Map<
    string,
    { status: 'loading' | 'ready' | 'error'; data?: unknown; error?: string }
  >();
  private detailHeights = new Map<string, number>();
  pins: { top: string[]; bottom: string[] } = { top: [], bottom: [] };
  private standalone = new Map<string, TreeNode>();
  tooltip:
    | { id: string; field: string; content: unknown; cell: HTMLElement }
    | undefined;
  private tipTimer: ReturnType<typeof setTimeout> | undefined;
  private lastRev = -1;
  private version = 0;
  announcement = '';

  constructor(private readonly grid: WarTreeGrid) {}

  private get g(): WarTreeGrid & TreeRowsProps {
    return this.grid;
  }
  private fire(name: string, detail: unknown): void {
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable: false });
  }

  sync(changed: PropertyValues): void {
    if (changed.has('pinnedTopRows'))
      this.pins.top = this.ids(this.g.pinnedTopRows, 'top');
    if (changed.has('pinnedBottomRows'))
      this.pins.bottom = this.ids(this.g.pinnedBottomRows, 'bottom');
    if (
      changed.has('data') &&
      !changed.has('pinnedTopRows') &&
      !changed.has('pinnedBottomRows')
    ) {
      this.detailState.clear();
    }
    this.version++;
  }
  private ids(list: readonly unknown[] | undefined, side: string): string[] {
    const out: string[] = [];
    for (const item of list ?? []) {
      if (typeof item === 'string') out.push(item);
      else if (item && typeof item === 'object') {
        const raw = (item as { id?: unknown }).id;
        const id =
          typeof raw === 'string' || typeof raw === 'number'
            ? String(raw)
            : `${side}-${this.standalone.size}`;
        this.standalone.set(id, new TreeNode(id, item));
        out.push(id);
      }
    }
    return out;
  }
  dispose(): void {
    clearTimeout(this.tipTimer);
  }

  // ------------------------------------------------------- aggregate engine

  private visible(): Set<string> | undefined {
    return this.g.aggregateOnFiltered
      ? this.grid.query.view()?.visible
      : undefined;
  }
  private kids(n: TreeNode): readonly TreeNode[] {
    const all = nodeState(n).children;
    const vis = this.visible();
    return vis ? all.filter((c) => vis.has(c.id)) : all;
  }
  private fresh(): void {
    const key = [
      this.grid.model.rev,
      this.version,
      this.grid.query.view() ? this.grid.query.filterActive() : 0,
      this.g.aggregateOnFiltered ? 1 : 0,
      this.g.aggregateSource ?? '',
      this.grid.columns?.length ?? 0,
    ].join(':');
    if (key !== this.cacheKey) {
      this.cacheKey = key;
      this.prevValues = new Map([...this.memo].map(([k, r]) => [k, r?.value]));
      this.flash.clear();
      this.memo.clear();
      this.numbers = undefined;
    }
  }
  /** Drops cached aggregates and recomputes them on the next draw. */
  refreshAggregates(): void {
    this.version++;
    this.cacheKey = '';
    this.grid.requestUpdate();
  }
  private defOf(field: string): TreeColumnDef | undefined {
    return this.grid.colsUi.cols.leaves().find((l) => l.id === field)?.def;
  }
  isAggregateColumn(def: TreeColumnDef): boolean {
    const a = def.aggregate;
    return (
      !!a &&
      !Array.isArray(a) &&
      def.id !== this.grid.treeField &&
      def.field !== this.grid.treeField &&
      (def as { aggregateRollup?: boolean }).aggregateRollup !== false
    );
  }
  private valueIn(def: TreeColumnDef, node: TreeNode): unknown {
    return this.grid.colsUi.cols.valueOf(def, nodeState(node).row);
  }
  private resolve(
    spec: Spec,
    def: TreeColumnDef,
  ): {
    name: string;
    fn?: TreeAggregateFn | undefined;
  } {
    if (typeof spec === 'function')
      return { name: 'custom', fn: spec as TreeAggregateFn };
    if (NAMES[spec]) return { name: spec };
    const fn = registry.get(spec);
    if (fn) return { name: spec, fn };
    if (!this.warned.has(spec)) {
      this.warned.add(spec);
      devWarn(
        'war-tree-grid',
        `unknown aggregate "${spec}" on column "${def.id ?? def.field}"`,
        true,
      );
    }
    return { name: spec };
  }
  private leavesOf(n: TreeNode, scope: string, own: boolean): TreeNode[] {
    const out: TreeNode[] = [];
    if (scope === 'children') out.push(...this.kids(n));
    else {
      const stack = [...this.kids(n)].reverse();
      while (stack.length) {
        const c = stack.pop()!;
        const k = this.kids(c);
        if (k.length) for (let i = k.length - 1; i >= 0; i--) stack.push(k[i]!);
        else out.push(c);
      }
    }
    if (own) out.unshift(n);
    return out;
  }
  /** Reduces already-collected rows with one aggregate. */
  reduce(
    spec: Spec,
    def: TreeColumnDef,
    nodes: TreeNode[],
    parent: TreeNode | undefined,
    values?: unknown[],
  ): TreeAggregateResult {
    const { name, fn } = this.resolve(spec, def);
    const vals = values ?? nodes.map((n) => this.valueIn(def, n));
    const inputs = nodes.map((n, i) => ({ id: n.id, value: vals[i] }));
    const nulls = vals.filter(absent).length;
    const res: TreeAggregateResult = {
      value: undefined,
      fn: name,
      count: nodes.length,
      nulls,
      inputs,
      source: 'client',
    };
    const present = vals.filter((v) => !absent(v));
    if (fn) {
      try {
        const ctx = Object.assign(
          nodes.map((n) => nodeState(n).row),
          { values: vals, nodes, parent, column: def },
        ) as unknown as TreeAggregateContext;
        res.value = fn(ctx);
        this.explainInto(res, def, vals, nodes, parent);
      } catch (error) {
        res.error = error instanceof Error ? error.message : String(error);
        console.error(`[war-tree-grid] aggregate "${name}" threw`, error);
      }
      return res;
    }
    this.explainInto(res, def, vals, nodes, parent);
    const nums = present.filter(isNum);
    const weightField = (def as { aggregateWeightField?: string })
      .aggregateWeightField;
    switch (name) {
      case 'count':
        res.value =
          (def as { countNulls?: boolean }).countNulls === false
            ? present.length
            : nodes.length;
        break;
      case 'sum':
        res.value = nums.reduce((a, b) => a + b, 0);
        break;
      case 'avg':
        if (weightField) {
          let sw = 0;
          let sv = 0;
          for (let i = 0; i < nodes.length; i++) {
            const w = treeRead(nodeState(nodes[i]!).row, weightField);
            const v = vals[i];
            if (isNum(w) && w > 0 && isNum(v)) {
              sw += w;
              sv += v * w;
            }
          }
          res.value = sw > 0 ? sv / sw : undefined;
        } else
          res.value = nums.length
            ? nums.reduce((a, b) => a + b, 0) / nums.length
            : undefined;
        break;
      case 'min':
      case 'max': {
        if (!present.length) break;
        const sign = name === 'min' ? 1 : -1;
        const strings = present.every((v) => typeof v === 'string');
        let best = present[0];
        for (const v of present) {
          const cmp = strings
            ? (v as string).localeCompare(best as string)
            : (orderKey(v) as number) - (orderKey(best) as number);
          if (cmp * sign < 0) best = v;
        }
        res.value = best;
        break;
      }
      default:
        break;
    }
    return res;
  }
  private explainInto(
    res: TreeAggregateResult,
    def: TreeColumnDef,
    values: unknown[],
    nodes: TreeNode[],
    parent: TreeNode | undefined,
  ): void {
    const explain = (def as { aggregateExplain?: (c: unknown) => string })
      .aggregateExplain;
    if (!explain) return;
    try {
      res.explain = explain({ values, nodes, parent, column: def });
    } catch {
      /* an explanation is optional */
    }
  }
  private isLazy(n: TreeNode): boolean {
    return (
      this.grid.model.isExpandable(n) &&
      nodeState(n).children.length === 0 &&
      nodeState(n).loadState !== 'loaded'
    );
  }
  private serverValue(n: TreeNode, field: string): unknown {
    const agg = treeRead(nodeState(n).row, 'aggregates');
    return agg && typeof agg === 'object'
      ? (agg as Record<string, unknown>)[field]
      : undefined;
  }
  /** The rollup of one parent in one column, or undefined for plain cells. */
  aggregateOf(
    node: TreeNode,
    def: TreeColumnDef,
  ): TreeAggregateResult | undefined {
    if (!this.isAggregateColumn(def)) return undefined;
    const field = def.id ?? def.field ?? '';
    const real = nodeState(node).children.length > 0;
    const source = this.g.aggregateSource ?? 'client';
    const server = this.serverValue(node, field);
    const lazy = this.isLazy(node);
    if (!real && !(lazy && server !== undefined && source !== 'client'))
      return undefined;
    this.fresh();
    const key = `${node.id}\u0000${field}`;
    if (this.memo.has(key)) return this.memo.get(key);
    let res: TreeAggregateResult;
    if (!real || source === 'server') {
      res = {
        value: server,
        fn: this.resolve(def.aggregate as Spec, def).name,
        count: 0,
        nulls: 0,
        inputs: [],
        source: 'server',
        stale: nodeState(node).loadState === 'loading',
      };
      if (real && server === undefined) res = this.client(node, def);
    } else {
      res = this.client(node, def);
      if (source === 'auto' && server !== undefined) {
        const tol = this.g.aggregateTolerance ?? 0;
        const a = res.value;
        const differs =
          isNum(a) && isNum(server) ? Math.abs(a - server) > tol : a !== server;
        if (differs) {
          res.mismatch = { client: a, server };
          const mk = `${key}\u0000${String(a)}\u0000${JSON.stringify(server)}`;
          if (!this.mismatchSeen.has(mk)) {
            this.mismatchSeen.add(mk);
            queueMicrotask(() =>
              this.fire('aggregate-mismatch', {
                id: node.id,
                field,
                client: a,
                server,
              }),
            );
            (
              this.g as unknown as {
                onAggregateMismatch?: (d: unknown) => void;
              }
            ).onAggregateMismatch?.({ id: node.id, field, client: a, server });
          }
        }
      }
    }
    this.memo.set(key, res);
    if (this.prevValues.has(key) && this.prevValues.get(key) !== res.value)
      this.flash.add(node.id);
    return res;
  }
  private client(node: TreeNode, def: TreeColumnDef): TreeAggregateResult {
    const d = def as TreeColumnDef & {
      aggregateScope?: 'leaves' | 'children';
      includeParentOwnValue?: boolean;
    };
    const scope = d.aggregateScope ?? 'leaves';
    const nodes = this.leavesOf(node, scope, !!d.includeParentOwnValue);
    let values: unknown[] | undefined;
    if (scope === 'children') {
      values = nodes.map((c) =>
        c === node || !this.kids(c).length
          ? this.valueIn(def, c)
          : this.aggregateOf(c, def)?.value,
      );
    }
    return this.reduce(d.aggregate as Spec, def, nodes, node, values);
  }
  getAggregateValue(id: string, field: string): unknown {
    const node = this.grid.getNodeById(id);
    const def = this.defOf(field);
    if (!node || !def) return undefined;
    return this.aggregateOf(node, def)?.value;
  }
  getAggregateInfo(id: string, field: string): TreeAggregateInfo | undefined {
    const node = this.grid.getNodeById(id);
    const def = this.defOf(field);
    const r = node && def ? this.aggregateOf(node, def) : undefined;
    if (!r) return undefined;
    const n = this.g.aggregateTooltip?.topN ?? 3;
    const top = r.inputs
      .filter((i) => !absent(i.value))
      .sort(
        (a, b) =>
          (isNum(b.value) ? b.value : 0) - (isNum(a.value) ? a.value : 0),
      )
      .slice(0, n);
    return {
      fn: r.fn,
      value: r.value,
      count: r.count,
      nulls: r.nulls,
      top,
      formula: `${r.fn}(${field})`,
      source: r.source,
      ...(r.explain ? { explain: r.explain } : {}),
    };
  }
  describe(def: TreeColumnDef, r: TreeAggregateResult): string {
    const label = NAMES[r.fn]?.[0] ?? r.fn;
    return r.source === 'server'
      ? `${label} from the server`
      : `${label} of ${r.count} descendants`;
  }
  headerDescription(def: TreeColumnDef): string | undefined {
    if (!this.isAggregateColumn(def)) return undefined;
    const a = def.aggregate;
    const name = typeof a === 'string' ? a : 'custom';
    const word = NAMES[name]?.[1] ?? name;
    return `${def.header ?? def.id ?? def.field ?? ''}, ${word}`;
  }
  /** The text or template of an aggregate cell. */
  render(def: TreeColumnDef, r: TreeAggregateResult, node: TreeNode): unknown {
    if (r.error)
      return html`<span
        class="agg-error"
        role="img"
        aria-label="Aggregate error"
        >!</span
      >`;
    const d = def as TreeColumnDef & {
      aggregateFormatter?: (v: unknown, c: unknown) => unknown;
    };
    let body: unknown;
    if (d.aggregateFormatter)
      body = d.aggregateFormatter(r.value, { column: def, node, result: r });
    else if (absent(r.value)) body = '';
    else
      body = this.grid.colsUi.cols.text(
        { ...def, valueGetter: () => r.value },
        {},
      );
    if (typeof body === 'object' && body !== null && !('_$litType$' in body))
      body = JSON.stringify(body);
    const mode = this.g.aggregateLabelMode ?? 'none';
    const mark = r.mismatch
      ? html`<span class="agg-warn" role="img" aria-label="Server total differs"
          >⚠</span
        >`
      : nothing;
    const prefix =
      mode === 'prefix' && !absent(r.value)
        ? html`<span class="agg-prefix" aria-hidden="true"
            >${NAMES[r.fn]?.[2] ?? r.fn}
          </span>`
        : nothing;
    return html`${prefix}${body}${mark}`;
  }
  aggregateClasses(def: TreeColumnDef): string {
    return `agg ${(def as { aggregateCellClass?: string }).aggregateCellClass ?? ''}`;
  }

  // -------------------------------------------------------- footer + summary

  private footerNodes(): TreeNode[] {
    this.fresh();
    const vis = this.visible();
    const out: TreeNode[] = [];
    this.grid.model.forEachNode((n) => {
      if (vis && !vis.has(n.id)) return;
      if (this.kids(n).length) return;
      out.push(n);
    });
    if (this.g.pinnedRowsInTotals)
      for (const id of [...this.pins.top, ...this.pins.bottom]) {
        const s = this.standalone.get(id);
        if (s) out.push(s);
      }
    return out;
  }
  footerResult(def: TreeColumnDef, spec: Spec): TreeAggregateResult {
    return this.reduce(spec, def, this.footerNodes(), undefined);
  }
  hasFooterAggregate(def: TreeColumnDef): boolean {
    return !!(def as { footerAggregate?: unknown }).footerAggregate;
  }
  footerSpecs(def: TreeColumnDef): Spec[] {
    const f = (def as { footerAggregate?: Spec | Spec[] }).footerAggregate;
    return f === undefined ? [] : Array.isArray(f) ? f : [f];
  }
  footerContent(def: TreeColumnDef, spec: Spec): unknown {
    const r = this.footerResult(def, spec);
    const fmt = (
      def as {
        footerFormatter?: (v: unknown, c: unknown) => unknown;
      }
    ).footerFormatter;
    if (fmt) return fmt(r.value, { column: def, result: r });
    if (absent(r.value)) return '';
    return this.grid.colsUi.cols.text(
      { ...def, valueGetter: () => r.value },
      {},
    );
  }
  summaryContent(def: TreeColumnDef, row: TreeSummaryRow): unknown {
    const key = def.id ?? def.field ?? '';
    const spec = row.aggregates[key];
    return spec === undefined ? '' : this.footerContent(def, spec);
  }
  footerRowCount(): number {
    let n = 0;
    for (const l of this.grid.colsUi.cols.leaves())
      n = Math.max(n, this.footerSpecs(l.def).length);
    return n;
  }

  // ----------------------------------------------------------------- pinning

  pinRow(id: string, side: 'top' | 'bottom' = 'top'): boolean {
    if (!this.grid.getNodeById(id)) return false;
    this.unpinQuiet(id);
    this.pins[side].push(id);
    this.commitPins();
    this.fire('row-pinned', { id, side });
    this.grid.requestUpdate();
    return true;
  }
  unpinRow(id: string): boolean {
    const had = this.unpinQuiet(id);
    if (!had) return false;
    this.commitPins();
    this.fire('row-pinned', { id, side: null });
    this.grid.requestUpdate();
    return true;
  }
  private unpinQuiet(id: string): boolean {
    const a = this.pins.top.indexOf(id);
    if (a >= 0) this.pins.top.splice(a, 1);
    const b = this.pins.bottom.indexOf(id);
    if (b >= 0) this.pins.bottom.splice(b, 1);
    return a >= 0 || b >= 0;
  }
  private commitPins(): void {
    const g = this.g;
    g.pinnedTopRows = this.pins.top.map((i) => this.original(i));
    g.pinnedBottomRows = this.pins.bottom.map((i) => this.original(i));
  }
  private original(id: string): unknown {
    return this.standalone.has(id)
      ? nodeState(this.standalone.get(id)!).row
      : id;
  }
  pinnedNode(id: string): TreeNode | undefined {
    return this.grid.getNodeById(id) ?? this.standalone.get(id);
  }
  pinnedSide(id: string): 'top' | 'bottom' | undefined {
    return this.pins.top.includes(id)
      ? 'top'
      : this.pins.bottom.includes(id)
        ? 'bottom'
        : undefined;
  }
  pinnedRows(side: 'top' | 'bottom'): TreeRow[] {
    const out: TreeRow[] = [];
    for (const id of this.pins[side]) {
      const node = this.pinnedNode(id);
      if (!node) continue;
      out.push({
        kind: 'node',
        node,
        level: this.standalone.has(id) ? 1 : node.level + 1,
        posinset: 1,
        setsize: 1,
        key: id,
      });
    }
    return out;
  }
  isStandalone(id: string): boolean {
    return this.standalone.has(id);
  }

  // --------------------------------------------------------------- numbering

  /** Called before each draw with the visible rows. */
  prepare(
    rows: readonly TreeRow[],
    leaves: readonly { id: string; def: TreeColumnDef }[],
  ): void {
    this.numbers = undefined;
    this.merged.clear();
    for (const leaf of leaves) {
      if (!(leaf.def as { rowSpanMergeEqual?: boolean }).rowSpanMergeEqual)
        continue;
      let i = 0;
      while (i < rows.length) {
        const a = rows[i]!;
        let j = i + 1;
        if (a.kind === 'node') {
          const v = this.valueIn(leaf.def, a.node);
          while (
            j < rows.length &&
            rows[j]!.kind === 'node' &&
            rows[j]!.node.parent === a.node.parent &&
            !absent(v) &&
            this.valueIn(leaf.def, rows[j]!.node) === v
          )
            j++;
          if (j - i > 1) {
            this.merged.set(`${a.key}\u0000${leaf.id}`, {
              role: 'first',
              n: j - i,
            });
            for (let k = i + 1; k < j; k++)
              this.merged.set(`${rows[k]!.key}\u0000${leaf.id}`, {
                role: 'cont',
                n: 0,
              });
          }
        }
        i = j;
      }
    }
  }
  mergeOf(key: string, field: string) {
    return this.merged.get(`${key}\u0000${field}`);
  }
  numberingOn(): boolean {
    const m = this.g.rowNumbers?.mode;
    return m === 'path' || m === 'flat';
  }
  private siblings(node: TreeNode): readonly TreeNode[] {
    const list = node.parent
      ? nodeState(node.parent).children
      : this.grid.model.roots;
    const o = this.g.rowNumbers;
    return (o?.basis ?? 'visible') === 'source' || !this.grid.model.view
      ? list
      : this.grid.model.view.list(list, node.parent);
  }
  getRowPath(id: string): string {
    const node = this.grid.getNodeById(id);
    const o = this.g.rowNumbers;
    if (!node || !o || o.mode === 'none' || !o.mode) return '';
    this.fresh();
    const key = `${id}|${this.visible() ? 1 : 0}|${this.grid.query.filterActive()}|${this.grid.sortModel.length}|${o.mode}|${o.basis}`;
    this.numbers ??= new Map();
    const hit = this.numbers.get(key);
    if (hit !== undefined) return hit;
    const start = o.startAt ?? 1;
    const sep = o.separator ?? '.';
    let text: string;
    if (o.mode === 'flat') {
      const rows = this.grid.getRows().filter((r) => r.kind === 'node');
      const at = rows.findIndex((r) => r.node.id === id);
      text = at < 0 ? '' : String(at + start);
    } else {
      const parts: number[] = [];
      for (let n: TreeNode | undefined = node; n; n = n.parent)
        parts.unshift(this.siblings(n).indexOf(n) + start);
      text = parts.join(sep);
    }
    this.numbers.set(key, text);
    return text;
  }

  // ------------------------------------------------------------ rules/styles

  cellRules(
    def: TreeColumnDef,
    node: TreeNode,
    value: unknown,
    isAggregate: boolean,
    level: number,
  ): { cls: string; style: Record<string, string>; marks: TemplateResult[] } {
    const d = def as TreeColumnDef & {
      cellClassRules?: Record<string, (c: TreeCellRuleContext) => boolean>;
      cellStyle?: (
        c: TreeCellRuleContext,
      ) => Record<string, string> | undefined;
      cellRuleIndicators?: Record<string, { icon: string; label: string }>;
    };
    const out = {
      cls: '',
      style: {} as Record<string, string>,
      marks: [] as TemplateResult[],
    };
    if (!d.cellClassRules && !d.cellStyle) return out;
    const ctx: TreeCellRuleContext = {
      value,
      row: nodeState(node).row,
      node,
      isAggregate,
      level,
      column: def,
    };
    const classes: string[] = [];
    for (const [name, rule] of Object.entries(d.cellClassRules ?? {})) {
      let ok = false;
      try {
        ok = !!rule(ctx);
      } catch {
        ok = false;
      }
      if (!ok) continue;
      classes.push(name);
      const ind = d.cellRuleIndicators?.[name];
      if (ind)
        out.marks.push(
          html`<span class="rule-ind" role="img" aria-label=${ind.label}
            >${ind.icon}</span
          >`,
        );
    }
    out.cls = classes.join(' ');
    out.style = d.cellStyle?.(ctx) ?? {};
    return out;
  }
  rowRules(row: TreeRow): {
    cls: string;
    style: Record<string, string>;
    description: string | undefined;
  } {
    const g = this.g;
    const node = row.node;
    const ctx: TreeRowRuleContext = {
      row: nodeState(node).row,
      node,
      level: row.level - 1,
      isParent: nodeState(node).children.length > 0,
    };
    const cls: string[] = [];
    const lv = g.levelClasses;
    if (lv?.length) cls.push(lv[Math.min(ctx.level, lv.length - 1)] ?? '');
    for (const [name, rule] of Object.entries(g.rowClassRules ?? {}))
      if (rule(ctx)) cls.push(name);
    return {
      cls: cls.filter(Boolean).join(' '),
      style: g.rowStyle?.(ctx) ?? {},
      description: g.rowDescription?.(ctx),
    };
  }

  // --------------------------------------------------------------- templates

  templateFor(node: TreeNode, level: number): TemplateResult | undefined {
    const g = this.g;
    const t = g.rowTemplate;
    if (!t) return undefined;
    const rev = this.grid.model.rev;
    let key: string | undefined;
    if (typeof t === 'function') key = '';
    else if (g.rowTemplateSelector) {
      const c = this.tplCache.get(node);
      if (c && c.rev === rev) key = c.key;
      else {
        key = g.rowTemplateSelector(node);
        this.tplCache.set(node, { rev, key });
      }
    }
    if (key === undefined) return undefined;
    const aggregates: Record<string, unknown> = {};
    for (const l of this.grid.colsUi.cols.leaves()) {
      const r = this.aggregateOf(node, l.def);
      if (r) aggregates[l.id] = r.value;
    }
    const ctx: TreeRowTemplateContext = {
      row: nodeState(node).row,
      node,
      level,
      isParent: nodeState(node).children.length > 0,
      aggregates,
      ...(g.templateContext ?? {}),
    };
    return typeof t === 'function' ? t(ctx) : t[key]?.(ctx);
  }
  fullWidth(node: TreeNode): boolean {
    const f = this.g.fullWidthParentRows;
    return (
      nodeState(node).children.length > 0 &&
      (typeof f === 'function' ? f(node) : !!f)
    );
  }
  fullWidthContent(row: TreeRow): unknown {
    const node = row.node;
    const treeDef = this.grid.colsUi.cols
      .leaves()
      .find((l) => l.id === this.grid.treeField)?.def;
    const aggregates: Record<string, unknown> = {};
    for (const l of this.grid.colsUi.cols.leaves()) {
      const r = this.aggregateOf(node, l.def);
      if (r) aggregates[l.id] = this.render(l.def, r, node);
    }
    const ctx: TreeRowTemplateContext = {
      row: nodeState(node).row,
      node,
      level: row.level - 1,
      isParent: true,
      aggregates,
      ...(this.g.templateContext ?? {}),
    };
    if (this.g.fullWidthTemplate) return this.g.fullWidthTemplate(ctx);
    const label = treeDef
      ? this.grid.colsUi.cols.text(treeDef, nodeState(node).row)
      : node.id;
    return html`${label}${Object.values(aggregates).map(
      (v) => html` <span class="fw-agg">${v as TemplateResult}</span>`,
    )}`;
  }

  // ----------------------------------------------------------- detail panels

  detailEnabled(node: TreeNode): boolean {
    const d = this.g.detailPanel;
    return !!d && (d.enabled ? !!d.enabled(nodeState(node).row) : true);
  }
  isDetailOpen(id: string): boolean {
    return this.detailOpen.has(id);
  }
  toggleDetail(id: string, open?: boolean): boolean {
    const node = this.grid.getNodeById(id);
    const d = this.g.detailPanel;
    if (!node || !d || !this.detailEnabled(node)) return false;
    const next = open ?? !this.detailOpen.has(id);
    if (next === this.detailOpen.has(id)) return next;
    if (next) {
      if (d.multiple === false) this.detailOpen.clear();
      this.detailOpen.add(id);
      void this.loadDetail(node);
    } else this.detailOpen.delete(id);
    this.fire('detail-toggle', { id, open: next });
    this.grid.requestUpdate();
    return next;
  }
  async loadDetail(node: TreeNode, force = false): Promise<void> {
    const d = this.g.detailPanel;
    if (!d?.loadData) return;
    const st = this.detailState.get(node.id);
    if (!force && d.cache !== false && st?.status === 'ready') return;
    if (st?.status === 'loading') return;
    this.detailState.set(node.id, { status: 'loading' });
    this.grid.requestUpdate();
    try {
      const data = await d.loadData(nodeState(node).row);
      this.detailState.set(node.id, { status: 'ready', data });
    } catch (error) {
      this.detailState.set(node.id, {
        status: 'error',
        error: error instanceof Error ? error.message : String(error),
      });
    }
    this.grid.requestUpdate();
  }
  detailHeight(key: string): number {
    const d = this.g.detailPanel;
    if (!d || !this.detailOpen.has(key)) return 0;
    return typeof d.height === 'number'
      ? d.height
      : (this.detailHeights.get(key) ?? 120);
  }
  measureDetails(): void {
    let changed = false;
    for (const el of this.grid.shadowRoot?.querySelectorAll<HTMLElement>(
      '.detail[data-detail]',
    ) ?? []) {
      const id = el.dataset['detail']!;
      const h = el.offsetHeight;
      if (h && this.detailHeights.get(id) !== h) {
        this.detailHeights.set(id, h);
        changed = true;
      }
    }
    if (changed && this.g.detailPanel?.height !== undefined)
      if (this.g.detailPanel.height === 'auto') this.grid.requestUpdate();
  }
  renderToggle(node: TreeNode): unknown {
    if (!this.detailEnabled(node)) return nothing;
    const open = this.detailOpen.has(node.id);
    return html`<button
      type="button"
      class="detail-toggle"
      data-detail-toggle=${node.id}
      aria-expanded=${String(open)}
      aria-controls=${`detail-${node.id}`}
      aria-label=${open ? 'Hide details' : 'Show details'}
      @click=${(e: Event) => {
        e.stopPropagation();
        this.toggleDetail(node.id);
      }}
    >
      ${open ? '▾' : '▸'}
    </button>`;
  }
  renderDetail(row: TreeRow, label: string): unknown {
    const d = this.g.detailPanel;
    const node = row.node;
    if (!d || !this.detailOpen.has(node.id)) return nothing;
    const st = this.detailState.get(node.id);
    const rowData = nodeState(node).row;
    let body: unknown;
    if (d.loadData && (!st || st.status === 'loading'))
      body = html`<span class="notice" role="status">Loading</span>`;
    else if (st?.status === 'error')
      body = html`<span class="notice" role="alert">${st.error}</span>
        <button
          type="button"
          class="retry"
          data-detail-retry=${node.id}
          @click=${() => void this.loadDetail(node, true)}
        >
          Retry
        </button>`;
    else if (d.nestedGridOptions && Array.isArray(st?.data))
      body = html`<war-tree-grid
        class="nested"
        .data=${st.data}
        .columns=${d.nestedGridOptions['columns']}
        .defaultExpandDepth=${d.nestedGridOptions['defaultExpandDepth']}
      ></war-tree-grid>`;
    else body = d.template?.(rowData, node, st?.data) ?? nothing;
    return html`<div
      class="detail"
      role="region"
      id=${`detail-${node.id}`}
      data-detail=${node.id}
      aria-label=${label}
      aria-busy=${st?.status === 'loading' ? 'true' : nothing}
      @keydown=${(e: KeyboardEvent) => this.detailKey(e, node.id)}
    >
      ${body}
    </div>`;
  }
  private detailKey(e: KeyboardEvent, id: string): void {
    if (e.key === 'ArrowUp' && e.ctrlKey) {
      e.stopPropagation();
      e.preventDefault();
      this.grid.shadowRoot
        ?.querySelector<HTMLElement>(`.row[data-key="${CSS.escape(id)}"]`)
        ?.focus();
    }
  }

  // ---------------------------------------------------------------- tooltips

  private cellInfo(
    e: Event,
  ): { cell: HTMLElement; id: string; field: string } | undefined {
    const cell = (e.target as HTMLElement).closest?.<HTMLElement>(
      '.cell[data-field]',
    );
    const row = cell?.closest<HTMLElement>('.row[data-key]');
    if (!cell || !row) return undefined;
    return { cell, id: row.dataset['key']!, field: cell.dataset['field']! };
  }
  private tipContent(id: string, field: string, cell: HTMLElement): unknown {
    const node = this.pinnedNode(id);
    const def = this.defOf(field);
    if (!node || !def) return undefined;
    const t = this.g.aggregateTooltip;
    const agg = this.aggregateOf(node, def);
    if (agg && t?.enabled) {
      const info = this.getAggregateInfo(id, field)!;
      return html`<ul class="tip-list">
        <li>${NAMES[info.fn]?.[0] ?? info.fn}</li>
        <li>Count: ${info.count}</li>
        <li>Nulls skipped: ${info.nulls}</li>
        ${info.top.map((i) => html`<li>${i.id}: ${String(i.value)}</li>`)}
        ${t.showFormula ? html`<li>Formula: ${info.formula}</li>` : nothing}
        ${info.explain ? html`<li>${info.explain}</li>` : nothing}
      </ul>`;
    }
    const row = nodeState(node).row;
    const d = def as TreeColumnDef & {
      tooltip?: (row: unknown) => string | undefined;
      tooltipField?: string;
    };
    let text: string | undefined;
    if (d.tooltip) text = d.tooltip(row);
    else if (d.tooltipField) {
      const v = treeRead(row, d.tooltipField);
      text = absent(v) ? undefined : String(v);
    } else text = this.g.rowTooltip?.(row);
    if (text === undefined) return undefined;
    if (
      this.g.tooltipOnOverflowOnly &&
      cell.scrollWidth <= cell.clientWidth &&
      !(
        cell.querySelector<HTMLElement>('.label') &&
        cell.querySelector<HTMLElement>('.label')!.scrollWidth >
          cell.querySelector<HTMLElement>('.label')!.clientWidth
      )
    )
      return undefined;
    return text;
  }
  private showTip(e: Event): void {
    const info = this.cellInfo(e);
    if (!info) return;
    if (this.tooltip?.cell === info.cell) return;
    clearTimeout(this.tipTimer);
    const content = this.tipContent(info.id, info.field, info.cell);
    if (content === undefined) {
      this.hideTip();
      return;
    }
    const open = () => {
      this.tooltip = { ...info, content };
      this.grid.requestUpdate();
    };
    const delay = this.g.tooltipShowDelay ?? 500;
    if (delay <= 0) open();
    else this.tipTimer = setTimeout(open, delay);
  }
  hideTip(): void {
    clearTimeout(this.tipTimer);
    if (this.tooltip) {
      this.tooltip = undefined;
      this.grid.requestUpdate();
    }
  }
  onOver(e: Event): void {
    this.showTip(e);
  }
  onOut(e: PointerEvent): void {
    const to = e.relatedTarget as HTMLElement | null;
    if (to?.closest?.('.tip')) return;
    if (to && this.tooltip?.cell.contains(to)) return;
    this.hideTip();
  }
  onFocusIn(e: Event): void {
    this.showTip(e);
  }
  onFocusOut(): void {
    this.hideTip();
  }
  onKeydown(e: KeyboardEvent): boolean {
    if (e.key === 'Escape' && (this.tooltip || this.tipTimer)) {
      const was = !!this.tooltip;
      this.hideTip();
      return was;
    }
    if (e.key === 'End' && e.ctrlKey && this.g.showFooter) {
      const foot =
        this.grid.shadowRoot?.querySelector<HTMLElement>('[data-totals]');
      const rows = this.grid.getRows();
      const last = rows[rows.length - 1]?.key;
      const at = (e.target as HTMLElement).closest<HTMLElement>(
        '.row[data-key]',
      )?.dataset['key'];
      if (foot && at !== undefined && at === last) {
        e.preventDefault();
        e.stopPropagation();
        foot.focus();
        return true;
      }
    }
    return false;
  }
  renderTip(): unknown {
    const t = this.tooltip;
    if (!t) return nothing;
    return html`<div
      class="tip"
      role="tooltip"
      id="war-tree-tip"
      part="tooltip"
    >
      ${t.content}
    </div>`;
  }
  tipFor(id: string, field: string): string | undefined {
    return this.tooltip &&
      this.tooltip.id === id &&
      this.tooltip.field === field
      ? 'war-tree-tip'
      : undefined;
  }
  renderLive(): unknown {
    return this.announcement
      ? html`<div class="sr-only" role="status" aria-live="polite">
          ${this.announcement}
        </div>`
      : nothing;
  }

  afterUpdate(): void {
    this.measureDetails();
    const rev = this.grid.model.rev;
    if (rev !== this.lastRev) {
      const first = this.lastRev === -1;
      this.lastRev = rev;
      if (!first) {
        this.fire('aggregates-changed', { rev });
        (
          this.g as unknown as { onAggregatesChanged?: (d: unknown) => void }
        ).onAggregatesChanged?.({ rev });
        this.announcement = 'Totals updated';
      }
    }
  }
}
