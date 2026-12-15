import {
  html,
  nothing,
  svg,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  formatTick,
  readField,
  toNumber,
  niceDomain,
  resolveSeries,
  runs,
  seriesPath,
  stackTops,
  dashArray,
  valueStops,
  type Domain,
  type LabelOptions,
  type LineBand,
  type LineColorAssignment,
  type LineCurve,
  type LineIssue,
  type LineMarkers,
  type LineMissing,
  type LinePaletteName,
  type LinePoint,
  type LineSeriesOptions,
  type Resolved,
  type ResolvedSeries,
} from './line-chart-core.js';
import {
  areaBaseline,
  areaPath,
  bandEdges,
  lineChartDecimate,
  signedPolygons,
} from './line-chart-area.js';
import {
  lineChartChanged,
  lineChartShape,
  lineChartToCsv,
  type LineDataOptions,
  type LineShaped,
} from './line-chart-data.js';
import {
  LINE_CHART_HC_SHAPES,
  lineChartDrawMarkers,
  lineChartMergeMarker,
  lineChartNearest,
  lineChartPointKey,
  lineChartPointMarker,
  lineChartRenderMarker,
  lineChartResolveColor,
  type LineMarkerPos,
} from './line-chart-markers.js';
import { lineChartStyles } from './line-chart-styles.js';
import { en as lineChartEnglish } from '@warlockcode/warui-core/i18n/messages/line-chart';
import { registerMessages } from '../../base/messages.js';

registerMessages('line-chart', 'en', lineChartEnglish);

export interface WarLineChartGrid {
  visible?: boolean;
  color?: string;
  width?: number;
  dash?: string;
  opacity?: number;
  layer?: 'below' | 'above';
}
export interface WarLineChartYAxis {
  min?: number;
  max?: number;
  includeZero?: boolean;
  tickCount?: number;
  labels?: LabelOptions;
  grid?: WarLineChartGrid;
}
export interface WarLineChartXAxis {
  categoryOrder?: 'data' | 'asc' | 'desc' | string[];
  /** `between` centres each point in its slot; `edge` puts the first point at the left edge and the last at the right. */
  placement?: 'between' | 'edge';
  labels?: {
    formatter?: (category: string, index: number) => unknown;
    /** Degrees; negative leans left, so the end of the label sits at its tick. */
    rotation?: number;
  };
  grid?: WarLineChartGrid;
}
export interface WarLineChartTooltip {
  mode?: 'shared' | 'none';
  valueFormatter?: (
    value: number,
    point: LinePoint,
    series: ResolvedSeries,
  ) => unknown;
  xFormatter?: (category: string, point: LinePoint | undefined) => unknown;
  /** Shown for a missing value; defaults to a dash. */
  placeholder?: string;
}
export interface WarLineChartAccessibility {
  enabled?: boolean;
  label?: string;
  labelledBy?: string;
  role?: string;
  keyboard?: { enabled?: boolean };
}
export interface WarLineChartAxis {
  id: string;
  type: 'linear' | 'category';
  getDomain(): [number, number] | string[];
}
export interface WarLineChartResizeDetail {
  oldSize: { width: number; height: number };
  size: { width: number; height: number };
}

export type WarLineChartSize = number | 'auto' | '100%';
export type WarLineChartSeries = LineSeriesOptions;
export type WarLineChartMissing = LineMissing;
export type WarLineChartMarkers = LineMarkers;
export type WarLineChartDataOptions = LineDataOptions;
export type WarLineChartCurve = LineCurve;
export type WarLineChartPalette = LinePaletteName;
export type WarLineChartColorAssignment = LineColorAssignment;
export type WarLineChartPoint = LinePoint;
export type WarLineChartIssue = LineIssue;
export type WarLineChartResolvedSeries = ResolvedSeries;
let uidCounter = 0;
type Size = WarLineChartSize;
const DEFAULT_HEIGHT = 320;
const DEFAULT_WIDTH = 640;
const LEGEND_HEIGHT = 28;
const sizeConverter = {
  fromAttribute: (value: string | null): Size | undefined => {
    if (value === null) return undefined;
    const n = Number(value);
    return value.trim() !== '' && Number.isFinite(n)
      ? n
      : value === '100%'
        ? '100%'
        : 'auto';
  },
};
const jsonConverter = {
  fromAttribute: (value: string | null): unknown => {
    if (!value) return undefined;
    try {
      return JSON.parse(value);
    } catch {
      return undefined;
    }
  },
};
const DATA_KEYS = [
  'data',
  'series',
  'categoryKey',
  'valueKey',
  'xField',
  'yField',
  'missing',
  'curve',
  'markers',
  'palette',
  'colorAssignment',
  'xAxis',
  'dataOptions',
  'hiddenIds',
  'dataVersion',
];

/**
 * Line chart for one category field and one or more measure fields; takes the same data as `war-bar-chart`.
 * @tag war-line-chart
 *
 * @fires war-resize - The size changed; detail has `oldSize` and `size`.
 * @fires war-animation-start - Detail has `duration` (0 when animation is off).
 * @fires war-animation-end - Detail has `duration`.
 * @fires war-a11y-warning - Detail has `code` (`missing-name`).
 * @fires war-data-issue - Detail has `issues`.
 * @csspart svg - The drawing.
 * @csspart line - Each series line.
 * @csspart axis - The axis labels.
 * @csspart tooltip - The shared tooltip.
 * @csspart legend - The legend.
 */
export class WarLineChart extends WarElement {
  static override styles = [WarElement.styles, ...lineChartStyles];
  static override properties = {
    data: { attribute: false },
    series: { converter: jsonConverter },
    categoryKey: { attribute: 'category-key' },
    valueKey: { attribute: 'value-key' },
    xField: { attribute: 'x-field' },
    yField: { attribute: 'y-field' },
    missing: {},
    curve: {},
    markers: { converter: jsonConverter },
    palette: { reflect: true },
    colorAssignment: { attribute: 'color-assignment' },
    animation: {
      converter: {
        fromAttribute: (v: string | null) =>
          v === 'false' || v === 'off' ? false : v === null ? undefined : true,
      },
    },
    dataOptions: { attribute: false },
    y2Axis: { attribute: false },
    hiddenIds: { state: true },
    emphasized: { state: true },
    selectedKeys: { state: true },
    keySeries: { state: true },
    announcement: { state: true },
    source: { attribute: false },
    dataVersion: { attribute: false },
    sourceState: { state: true },
    xAxis: { attribute: 'x-axis', converter: jsonConverter },
    yAxis: { attribute: 'y-axis', converter: jsonConverter },
    tooltip: { converter: jsonConverter },
    legend: {
      converter: {
        fromAttribute: (v: string | null) =>
          v === 'false' ? false : v === null ? undefined : true,
      },
    },
    width: { converter: sizeConverter },
    height: { converter: sizeConverter },
    autoResize: { attribute: 'auto-resize', type: Boolean },
    theme: { reflect: true },
    label: {},
    accessibility: { converter: jsonConverter },
    locale: {},
    measured: { state: true },
    active: { state: true },
  };

  /** Records: an array of objects. */
  declare data: unknown[];
  declare series: WarLineChartSeries[];
  declare categoryKey: string;
  declare valueKey: string;
  /** Alias of `categoryKey`. */
  declare xField: string | undefined;
  /** Alias of `valueKey`. */
  declare yField: string | undefined;
  /** How null and absent values draw: a gap, a bridge or zero. */
  declare missing: WarLineChartMissing;
  declare curve: WarLineChartCurve;
  declare markers: WarLineChartMarkers | undefined;
  declare palette: WarLineChartPalette;
  declare colorAssignment: WarLineChartColorAssignment;
  /** `false` or `{ enabled: false }` turns every animation off. */
  declare animation:
    boolean | { enabled?: boolean; duration?: number } | undefined;
  declare dataOptions: WarLineChartDataOptions | undefined;
  /** Secondary value axis for series with `axis: 'y2'`. */
  declare y2Axis: WarLineChartYAxis | undefined;
  declare private hiddenIds: ReadonlySet<string>;
  declare private emphasized: string | undefined;
  declare private selectedKeys: ReadonlySet<string>;
  declare private keySeries: string | undefined;
  declare private announcement: string;
  private markPos: LineMarkerPos[] = [];
  /** A promise, a function returning one, a subscribable or an async iterable that supplies data. */
  declare source: unknown;
  declare dataVersion: unknown;
  declare private sourceState: {
    status: 'idle' | 'loading' | 'error' | 'ready';
    error?: unknown;
  };
  declare xAxis: WarLineChartXAxis | undefined;
  declare yAxis: WarLineChartYAxis | undefined;
  declare tooltip: WarLineChartTooltip | undefined;
  declare legend: boolean | { visible?: boolean } | undefined;
  /** Pixels, or `auto` / `100%` to follow the parent. */
  declare width: WarLineChartSize | undefined;
  declare height: WarLineChartSize | undefined;
  declare autoResize: boolean;
  declare theme: 'auto' | 'light' | 'dark';
  /** Accessible name. */
  declare label: string;
  declare accessibility: WarLineChartAccessibility | undefined;
  declare locale: string | undefined;
  declare private measured: { width: number; height: number };
  declare private active: number | undefined;

  private readonly localize = new LocalizeController(this);
  private resolved: Resolved = {
    categories: [],
    series: [],
    issues: [],
    parses: 0,
  };
  private version = 0;
  private observer: ResizeObserver | undefined;
  private warnedName = '';
  private lastInput: unknown;
  private lastVersion: unknown;
  private forceResolve = false;
  private readonly uid = `lc${++uidCounter}`;
  private visibilityBefore: Set<string> | undefined;
  private sourceToken = 0;
  private unsubscribe: (() => void) | undefined;
  private shaped: LineShaped | undefined;
  private pending: unknown[] | undefined;
  private pendingTimer: ReturnType<typeof setTimeout> | undefined;
  private shown = '';

  constructor() {
    super();
    this.data = [];
    this.series = [];
    this.categoryKey = 'category';
    this.valueKey = 'value';
    this.missing = 'gap';
    this.curve = 'linear';
    this.palette = 'default';
    this.colorAssignment = 'byIndex';
    this.autoResize = true;
    this.theme = 'auto';
    this.label = '';
    this.measured = { width: 0, height: 0 };
    this.hiddenIds = new Set();
    this.selectedKeys = new Set();
    this.announcement = '';
  }

  /** How many times the data was parsed since it last changed. */
  get parseCount(): number {
    return this.resolved.parses;
  }
  get categories(): readonly string[] {
    return this.resolved.categories;
  }
  get issues(): readonly LineIssue[] {
    return this.resolved.issues;
  }

  /** Adds records at the end (or the start) and caps the length with `dataOptions.maxPoints`. Never mutates the old array. */
  appendPoints(rows: unknown[], where: 'end' | 'start' = 'end'): void {
    const base = Array.isArray(this.data) ? this.data : [];
    let next = where === 'end' ? [...base, ...rows] : [...rows, ...base];
    const max = this.dataOptions?.maxPoints;
    if (max !== undefined && next.length > max)
      next =
        where === 'end' ? next.slice(next.length - max) : next.slice(0, max);
    this.data = next;
  }
  prependPoints(rows: unknown[]): void {
    this.appendPoints(rows, 'start');
  }
  /** Queues records and applies them together once per `interval` ms (default: next frame, 16 ms). `dataOptions.maxPoints` drops the oldest. */
  pushBatched(rows: unknown[], interval = 16): void {
    this.pending = [...(this.pending ?? []), ...rows];
    if (this.pendingTimer !== undefined) return;
    this.pendingTimer = setTimeout(() => {
      this.pendingTimer = undefined;
      const batch = this.pending ?? [];
      this.pending = undefined;
      this.appendPoints(batch);
    }, interval);
  }
  // ---- series API ----------------------------------------------------------

  private setHidden(ids: Iterable<string>): void {
    this.hiddenIds = new Set(ids);
  }
  isSeriesVisible(id: string): boolean {
    return this.resolved.series.find((s) => s.id === id)?.visible ?? false;
  }
  showSeries(id: string): void {
    const next = new Set(this.hiddenIds);
    next.delete(id);
    this.setHidden(next);
  }
  hideSeries(id: string): void {
    this.setHidden([...this.hiddenIds, id]);
  }
  /** Toggles a series; `war-series-toggle` is cancelable and carries `id` and `visible`. Returns whether it changed. */
  toggleSeries(id: string): boolean {
    const visible = !this.isSeriesVisible(id);
    const ev = new CustomEvent('war-series-toggle', {
      detail: { id, visible },
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    if (!this.dispatchEvent(ev)) return false;
    if (visible) this.showSeries(id);
    else this.hideSeries(id);
    return true;
  }
  /** Shows only this series; `restoreIsolation` brings the previous visibility back. */
  isolate(id: string): void {
    if (!this.visibilityBefore) this.visibilityBefore = new Set(this.hiddenIds);
    this.setHidden(
      this.resolved.series.map((s) => s.id).filter((x) => x !== id),
    );
  }
  restoreIsolation(): void {
    if (!this.visibilityBefore) return;
    this.setHidden(this.visibilityBefore);
    this.visibilityBefore = undefined;
  }
  showGroup(group: string, visible = true): void {
    const ids = this.resolved.series
      .filter((s) => s.group === group)
      .map((s) => s.id);
    const next = new Set(this.hiddenIds);
    for (const id of ids)
      if (visible) next.delete(id);
      else next.add(id);
    this.setHidden(next);
  }
  toggleGroup(group: string): void {
    const members = this.resolved.series.filter((s) => s.group === group);
    this.showGroup(group, !members.some((s) => s.visible));
  }
  addSeries(def: WarLineChartSeries): void {
    this.series = [...(this.series ?? []), def];
  }
  removeSeries(id: string): void {
    const at = this.resolved.series.findIndex((s) => s.id === id);
    if (at >= 0) this.series = this.series.filter((_, i) => i !== at);
  }
  /** Changes options of one series; its id, visibility and slot stay. */
  updateSeries(id: string, patch: Partial<WarLineChartSeries>): void {
    const at = this.resolved.series.findIndex((s) => s.id === id);
    if (at >= 0)
      this.series = this.series.map((d, i) =>
        i === at ? { ...d, ...patch } : d,
      );
  }
  moveSeries(id: string, to: number): void {
    const at = this.resolved.series.findIndex((s) => s.id === id);
    if (at < 0 || !this.series?.length) return;
    const list = [...this.series];
    const [def] = list.splice(at, 1);
    list.splice(Math.max(0, Math.min(list.length, to)), 0, def!);
    this.series = list;
  }
  /** Visibility, order and axis bindings as plain JSON. */
  getState(): {
    order: string[];
    hidden: string[];
    axes: Record<string, 'y' | 'y2'>;
  } {
    return {
      order: this.resolved.series.map((s) => s.id),
      hidden: [...this.hiddenIds],
      axes: Object.fromEntries(this.resolved.series.map((s) => [s.id, s.axis])),
    };
  }
  setState(state: {
    order?: string[];
    hidden?: string[];
    axes?: Record<string, 'y' | 'y2'>;
  }): void {
    let list = [...(this.series ?? [])];
    const ids = this.resolved.series.map((s) => s.id);
    if (state.order)
      list = state.order
        .map((id) => list[ids.indexOf(id)])
        .filter((d): d is WarLineChartSeries => !!d);
    const order = state.order ?? ids;
    if (state.axes)
      list = list.map((d, i) => {
        const axis = state.axes![order[i]!];
        return axis ? { ...d, axis } : d;
      });
    this.series = list;
    if (state.hidden) this.setHidden(state.hidden);
  }

  /** Runs the `source` again (retry after an error, or a new view). */
  async reload(): Promise<void> {
    const token = ++this.sourceToken;
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    const src = this.source;
    if (src === undefined || src === null) {
      this.sourceState = { status: 'idle' };
      return;
    }
    const mode = this.dataOptions?.sourceMode ?? 'replace';
    const apply = (rows: unknown) => {
      if (token !== this.sourceToken) return;
      const list = Array.isArray(rows)
        ? rows
        : rows === undefined
          ? []
          : [rows];
      if (mode === 'append') this.appendPoints(list);
      else this.data = rows as unknown[];
    };
    this.sourceState = { status: 'loading' };
    try {
      const value =
        typeof src === 'function'
          ? (
              src as (c: { resolution: number; signal: AbortSignal }) => unknown
            )({
              resolution: this.chartWidth,
              signal: new AbortController().signal,
            })
          : src;
      const sub = value as {
        subscribe?: (cb: (v: unknown) => void) => unknown;
        [Symbol.asyncIterator]?: () => AsyncIterator<unknown>;
        then?: unknown;
      };
      if (typeof sub?.then === 'function') {
        const rows = await (value as Promise<unknown>);
        apply(rows);
      } else if (typeof sub?.subscribe === 'function') {
        const off = sub.subscribe((v) => apply(v));
        this.unsubscribe = () => {
          if (typeof off === 'function') (off as () => void)();
          else
            (off as { unsubscribe?: () => void } | undefined)?.unsubscribe?.();
        };
      } else if (typeof sub?.[Symbol.asyncIterator] === 'function') {
        this.sourceState = { status: 'ready' };
        for await (const v of value as AsyncIterable<unknown>) apply(v);
        return;
      } else apply(value);
      if (token === this.sourceToken) this.sourceState = { status: 'ready' };
    } catch (error) {
      if (token === this.sourceToken)
        this.sourceState = { status: 'error', error };
    }
  }
  /** Forces a re-read of the data, for `changeDetection: 'manual'` and mutable buffers. */
  invalidate(): void {
    this.forceResolve = true;
    this.requestUpdate('data');
  }
  /** The normalized model after parsing, ordering and transforms; a copy. */
  getModel(): {
    categories: string[];
    series: { id: string; name: string; values: (number | null)[] }[];
    offsets: Record<string, string>;
  } {
    return {
      categories: [...this.resolved.categories],
      series: this.resolved.series.map((s) => ({
        id: s.id,
        name: s.name,
        values: s.points.map((p) => p?.value ?? null),
      })),
      offsets: Object.fromEntries(
        Object.entries(this.shaped?.offsets ?? {}).map(([k, v]) => [
          k,
          String(v),
        ]),
      ),
    };
  }
  toJSON(): string {
    return JSON.stringify(this.getModel());
  }
  toCsv(): string {
    const m = this.getModel();
    return lineChartToCsv(
      ['category', ...m.series.map((s) => s.name)],
      m.categories.map((c, i) => [c, ...m.series.map((s) => s.values[i])]),
    );
  }
  /** The source record, its index and parsed values for one point. */
  getPoint(
    seriesId: string,
    index: number,
  ):
    | { datum: unknown; index: number; category: string; value: number | null }
    | undefined {
    const p = this.resolved.series.find((s) => s.id === seriesId)?.points[
      index
    ];
    return p?.datum === undefined
      ? undefined
      : {
          datum: p.datum,
          index: p.index,
          category: p.category,
          value: p.value,
        };
  }
  /** Looks up a record by `dataOptions.pointKey`. */
  findByKey(key: unknown): unknown {
    const field = this.dataOptions?.pointKey;
    return field && Array.isArray(this.data)
      ? this.data.find((r) => readField(r, field) === key)
      : undefined;
  }

  /** The axis `x` (categories) or `y` (the rendered domain). */
  getAxis(id: 'x' | 'y'): WarLineChartAxis {
    return id === 'x'
      ? { id, type: 'category', getDomain: () => [...this.resolved.categories] }
      : {
          id,
          type: 'linear',
          getDomain: () => {
            const d = this.domain();
            return [d.min, d.max];
          },
        };
  }

  // ---- options -------------------------------------------------------------

  private get animated(): boolean {
    const a = this.animation;
    return !(a === false || (typeof a === 'object' && a.enabled === false));
  }
  private get duration(): number {
    return typeof this.animation === 'object'
      ? (this.animation.duration ?? 600)
      : 600;
  }
  private get legendVisible(): boolean {
    const l = this.legend;
    return l === undefined
      ? true
      : typeof l === 'boolean'
        ? l
        : l.visible !== false;
  }
  private get tooltipMode(): 'shared' | 'none' {
    return this.tooltip?.mode ?? 'shared';
  }
  private get keyboard(): boolean {
    return (
      this.accessibility?.keyboard?.enabled !== false &&
      this.tooltipMode !== 'none'
    );
  }
  private get chartWidth(): number {
    return typeof this.width === 'number'
      ? this.width
      : this.measured.width || DEFAULT_WIDTH;
  }
  private get chartHeight(): number {
    if (typeof this.height === 'number') return this.height;
    if (this.height === '100%' && this.measured.height > 0)
      return this.measured.height;
    return DEFAULT_HEIGHT;
  }

  // ---- lifecycle -----------------------------------------------------------

  override willUpdate(changed: PropertyValues): void {
    if (!this.hasUpdated || DATA_KEYS.some((k) => changed.has(k))) {
      const m = this.markers ?? {};
      const prev = this.lastInput;
      const stale =
        this.hasUpdated &&
        prev &&
        !this.forceResolve &&
        ![
          'series',
          'categoryKey',
          'valueKey',
          'xField',
          'yField',
          'missing',
          'curve',
          'markers',
          'palette',
          'colorAssignment',
          'xAxis',
          'dataOptions',
          'hiddenIds',
        ].some((k) => changed.has(k)) &&
        !lineChartChanged(
          { data: prev, version: this.lastVersion },
          {
            data: this.data,
            version: this.dataVersion ?? this.dataOptions?.version,
          },
          this.dataOptions?.changeDetection,
        );
      this.lastInput = this.data;
      this.lastVersion = this.dataVersion ?? this.dataOptions?.version;
      if (stale) return;
      this.forceResolve = false;
      const shaped = lineChartShape(
        {
          data: this.data,
          series: Array.isArray(this.series) ? this.series : [],
          categoryKey: this.xField ?? this.categoryKey,
          valueKey: this.yField ?? this.valueKey,
        },
        this.dataOptions,
      );
      this.shaped = shaped;
      this.resolved = resolveSeries({
        data: shaped.data,
        series: shaped.series,
        categoryKey: shaped.categoryKey,
        valueKey: shaped.valueKey,
        missing: this.missing,
        curve: this.curve,
        markers: { visible: m.visible !== false, size: m.size ?? 6 },
        markerOptions: m,
        palette: this.palette,
        colorAssignment: this.colorAssignment,
        categoryOrder: this.xAxis?.categoryOrder ?? 'data',
        hidden: this.hiddenIds,
        seriesName: (n) => this.localize.message('lineChartSeriesN', { n }),
      });
      this.resolved.issues.unshift(...shaped.issues);
      this.version++;
      this.active = undefined;
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.observe();
  }

  override disconnectedCallback(): void {
    this.unobserve();
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    super.disconnectedCallback();
  }

  private observe(): void {
    this.unobserve();
    if (!this.autoResize || typeof ResizeObserver === 'undefined') return;
    this.observer = new ResizeObserver((entries) => {
      const box = entries[entries.length - 1]?.contentRect;
      if (box) this.applySize(Math.round(box.width), Math.round(box.height));
    });
    this.observer.observe(this);
    // Re-enabling applies the current size without waiting for the next change.
    const now = this.getBoundingClientRect();
    if (now.width)
      this.applySize(Math.round(now.width), Math.round(now.height));
  }

  private unobserve(): void {
    this.observer?.disconnect();
    this.observer = undefined;
  }

  private applySize(width: number, height: number): void {
    const old = this.measured;
    if (width === old.width && height === old.height) return;
    this.measured = { width, height };
    this.emit<WarLineChartResizeDetail>('resize', {
      oldSize: old,
      size: { width, height },
    });
  }

  private drawCanvas(): void {
    const cv =
      this.renderRoot.querySelector<HTMLCanvasElement>('.marker-canvas');
    const ctx = cv?.getContext?.('2d');
    if (!cv || !ctx) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    lineChartDrawMarkers(
      ctx,
      this.markPos,
      (c) => lineChartResolveColor(this, c),
      this.selectedKeys,
    );
  }

  override updated(changed: PropertyValues): void {
    this.drawCanvas();
    this.style.setProperty(
      '--war-linechart-duration',
      `${this.animated ? this.duration : 0}ms`,
    );
    if (changed.has('source')) void this.reload();
    this.toggleAttribute('data-fill-height', this.height === '100%');
    if (this.theme === 'light' || this.theme === 'dark')
      this.setAttribute('data-war-theme', this.theme);
    else if (changed.has('theme')) this.removeAttribute('data-war-theme');
    if (
      changed.has('autoResize') &&
      this.hasUpdated &&
      changed.get('autoResize') !== undefined
    )
      this.observe();
    const dataChanged =
      DATA_KEYS.some((k) => changed.has(k)) || changed.size === 0;
    if (dataChanged) {
      const duration = this.animated ? this.duration : 0;
      this.emit('animation-start', { duration });
      if (duration === 0) this.emit('animation-end', { duration });
      else
        setTimeout(
          () => this.isConnected && this.emit('animation-end', { duration }),
          duration,
        );
      if (this.resolved.issues.length) {
        this.emit('data-issue', { issues: this.resolved.issues });
        for (const issue of this.resolved.issues)
          devWarn('war-line-chart', issue.message);
      }
    }
    const name = this.accessibleName();
    if (
      !name &&
      this.accessibility?.enabled !== false &&
      this.warnedName !== 'x'
    ) {
      this.warnedName = 'x';
      this.emit('a11y-warning', { code: 'missing-name' });
      devWarn(
        'war-line-chart',
        'set `label`, `title` or `accessibility.label` to name the chart.',
      );
    } else if (name) this.warnedName = '';
  }

  // ---- geometry ------------------------------------------------------------

  private tops(): Map<string, (number | null)[]> {
    return stackTops(this.resolved.series, this.resolved.categories.length);
  }

  private bandOf(s: ResolvedSeries, b: LineBand) {
    return bandEdges(
      b,
      s.points.map((p) => p?.datum),
      (d, field) => toNumber(readField(d, field)),
      s.points.map((p) => p?.value ?? null),
    );
  }

  private domain(axis: 'y' | 'y2' = 'y'): Domain {
    const values: number[] = [];
    const tops = this.tops();
    for (const s of this.resolved.series)
      if (s.visible && s.axis === axis) {
        const t = tops.get(s.id);
        if (t) {
          for (const v of t) if (v !== null) values.push(v);
          if (!s.stack?.negatives || s.stack.negatives === 'separate')
            values.push(0);
        } else
          for (const p of s.points)
            if (p && p.value !== null) values.push(p.value);
        if (
          s.area &&
          (s.area.baseline === undefined || s.area.baseline === 'zero')
        )
          values.push(0);
        if (typeof s.area?.baseline === 'number') values.push(s.area.baseline);
        for (const b of s.bands) {
          const e = this.bandOf(s, b);
          for (const v of [...e.low, ...e.high]) if (v !== null) values.push(v);
        }
      }
    const y = (axis === 'y2' ? this.y2Axis : this.yAxis) ?? {};
    return niceDomain(values, {
      min: y.min,
      max: y.max,
      includeZero: y.includeZero,
      tickCount:
        y.tickCount ?? Math.max(2, Math.round((this.chartHeight - 80) / 48)),
    });
  }

  private yLabel(value: number, index: number, domain: Domain): string {
    return formatTick(
      value,
      index,
      domain.ticks,
      domain.step,
      this.locale ?? this.localize.locale,
      this.yAxis?.labels,
    );
  }

  private xLabel(category: string, index: number): string {
    const f = this.xAxis?.labels?.formatter;
    if (f) {
      try {
        return String(f(category, index));
      } catch {
        return category;
      }
    }
    return category;
  }

  private accessibleName(): string {
    const a = this.accessibility ?? {};
    if (a.label) return a.label;
    if (a.labelledBy) {
      const root = this.getRootNode() as Document | ShadowRoot;
      const text = a.labelledBy
        .split(/\s+/)
        .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
        .filter(Boolean)
        .join(' ');
      if (text) return text;
    }
    return this.title || this.label || '';
  }

  /** Shows the shared tooltip at a category index, or hides it. */
  setActive(index: number | undefined): void {
    this.active = index;
  }

  // ---- selection and hover -------------------------------------------------

  private renderHover(
    s: ResolvedSeries,
    x: number,
    y: number,
    index: number,
  ): TemplateResult {
    const h = s.markers.hover ?? {};
    const r = (h.size ?? 10) / 2;
    const focus = this.keySeries === s.id;
    return svg`${h.halo ? svg`<circle class="halo" cx=${x} cy=${y} r=${r + h.halo} fill=${h.fill ?? s.color} opacity="0.25"></circle>` : nothing}<circle class="marker active-marker ${focus ? 'focus-marker' : ''}" data-series=${s.id} data-index=${index} cx=${x} cy=${y} r=${r} fill=${h.fill ?? s.color} stroke=${h.stroke ?? nothing} stroke-width=${h.strokeWidth ?? nothing}></circle>`;
  }

  /** Selected points as `{ seriesId, index }`. */
  getSelectedPoints(): { seriesId: string; index: number }[] {
    return [...this.selectedKeys].map((k) => {
      const at = k.lastIndexOf('|');
      return { seriesId: k.slice(0, at), index: Number(k.slice(at + 1)) };
    });
  }
  private setSelection(next: Set<string>): void {
    this.selectedKeys = next;
    this.emit('selection-change', { points: this.getSelectedPoints() });
  }
  /** Selects a point; `single` mode replaces the selection, `multiple` adds to it. */
  selectPoint(seriesId: string, index: number): void {
    const mode = this.markers?.selection ?? 'single';
    if (mode === 'none') return;
    const key = lineChartPointKey(seriesId, index);
    const next =
      mode === 'multiple' ? new Set(this.selectedKeys) : new Set<string>();
    next.add(key);
    this.setSelection(next);
  }
  deselectPoint(seriesId: string, index: number): void {
    const next = new Set(this.selectedKeys);
    if (next.delete(lineChartPointKey(seriesId, index)))
      this.setSelection(next);
  }
  clearSelection(): void {
    if (this.selectedKeys.size) this.setSelection(new Set());
  }
  togglePoint(seriesId: string, index: number): void {
    if (this.selectedKeys.has(lineChartPointKey(seriesId, index)))
      this.deselectPoint(seriesId, index);
    else this.selectPoint(seriesId, index);
  }
  private svgPoint(
    clientX: number,
    clientY: number,
    svgEl: SVGSVGElement,
  ): { x: number; y: number } {
    const box = svgEl.getBoundingClientRect();
    const k = box.width ? this.chartWidth / box.width : 1;
    return { x: (clientX - box.left) * k, y: (clientY - box.top) * k };
  }
  private onClick = (event: MouseEvent): void => {
    const mode = this.markers?.selection;
    if (!mode || mode === 'none') return;
    const pt = this.svgPoint(
      event.clientX,
      event.clientY,
      event.currentTarget as unknown as SVGSVGElement,
    );
    const hit = lineChartNearest(
      this.markPos,
      pt.x,
      pt.y,
      this.markers?.hitRadius ?? 12,
    );
    if (hit) this.togglePoint(hit.seriesId, hit.index);
    else if (mode === 'single') this.clearSelection();
  };
  private announce(seriesId: string, index: number): void {
    const s = this.resolved.series.find((x) => x.id === seriesId);
    const p = s?.points[index];
    if (!s || !p) return;
    this.announcement = `${s.name}, ${p.category}: ${p.value ?? ''}`;
  }

  // ---- interaction ---------------------------------------------------------

  private plot = { left: 0, top: 0, width: 0, height: 0 };
  private indexAt(clientX: number, svgEl: SVGSVGElement): number | undefined {
    const n = this.resolved.categories.length;
    if (!n) return undefined;
    const box = svgEl.getBoundingClientRect();
    const scale = box.width ? this.chartWidth / box.width : 1;
    const x = (clientX - box.left) * scale - this.plot.left;
    const edge = this.xAxis?.placement === 'edge';
    const i =
      edge && n > 1
        ? Math.round((x / this.plot.width) * (n - 1))
        : Math.floor((x / this.plot.width) * n);
    return Math.max(0, Math.min(n - 1, i));
  }

  private onMove = (event: PointerEvent): void => {
    if (this.tooltipMode === 'none') return;
    const mk = this.markers;
    if (mk && (mk.hitRadius !== undefined || mk.snap === false)) {
      const pt = this.svgPoint(
        event.clientX,
        event.clientY,
        event.currentTarget as unknown as SVGSVGElement,
      );
      const hit = lineChartNearest(
        this.markPos,
        pt.x,
        pt.y,
        mk.snap === false ? (mk.hitRadius ?? 8) : undefined,
      );
      this.active = hit?.index;
      return;
    }
    this.active =
      this.indexAt(
        event.clientX,
        event.currentTarget as unknown as SVGSVGElement,
      ) ?? undefined;
  };
  private onLeave = (): void => {
    this.keySeries = undefined;
    this.active = undefined;
  };
  private onKey = (event: KeyboardEvent): void => {
    if (!this.keyboard) return;
    const n = this.resolved.categories.length;
    if (!n) return;
    const rtl = this.direction === 'rtl';
    const cur = this.active ?? -1;
    let next: number | undefined;
    if (event.key === 'ArrowRight')
      next = Math.min(n - 1, cur + (rtl ? -1 : 1));
    else if (event.key === 'ArrowLeft')
      next = Math.max(0, (cur < 0 ? n : cur) + (rtl ? 1 : -1));
    else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      const vis = this.resolved.series.filter((x) => x.visible);
      if (!vis.length) return;
      const at = vis.findIndex((x) => x.id === this.keySeries);
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const pick = vis[(at + step + vis.length * 2) % vis.length]!;
      this.keySeries = pick.id;
      event.preventDefault();
      if (this.active === undefined) this.active = 0;
      this.announce(pick.id, this.active);
      return;
    } else if (event.key === 'Enter' || event.key === ' ') {
      const sid =
        this.keySeries ?? this.resolved.series.find((x) => x.visible)?.id;
      if (sid && this.active !== undefined && this.markers?.selection) {
        event.preventDefault();
        this.togglePoint(sid, this.active);
      }
      return;
    } else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = n - 1;
    else if (event.key === 'Escape') {
      this.active = undefined;
      return;
    } else return;
    event.preventDefault();
    this.active = Math.max(0, Math.min(n - 1, next));
    this.keySeries ??= this.resolved.series.find((x) => x.visible)?.id;
    if (this.keySeries) this.announce(this.keySeries, this.active);
  };

  // ---- rendering -----------------------------------------------------------

  private valueText(
    point: LinePoint | undefined,
    s: ResolvedSeries,
    domain: Domain,
  ): string {
    const placeholder = this.tooltip?.placeholder ?? '—';
    if (!point || point.raw === null) return placeholder;
    if (s.bands.length && !s.format) {
      const e = this.bandOf(s, s.bands[0]!);
      const lo = e.low[point.index];
      const hi = e.high[point.index];
      const mid = this.yLabel(point.raw, 0, { ...domain, ticks: [point.raw] });
      return lo !== null && lo !== undefined && hi !== null && hi !== undefined
        ? `${mid} (${this.yLabel(lo, 0, { ...domain, ticks: [lo] })} – ${this.yLabel(hi, 0, { ...domain, ticks: [hi] })})`
        : mid;
    }
    if (s.format) return s.format(point.raw);
    if (s.precision !== undefined || s.unit)
      return `${point.raw.toFixed(s.precision ?? 0)}${s.unit ? ` ${s.unit}` : ''}`;
    const f = this.tooltip?.valueFormatter;
    if (f) {
      try {
        return String(f(point.raw, point, s));
      } catch {
        /* fall back to the axis format */
      }
    }
    return this.yLabel(point.raw, 0, { ...domain, ticks: [point.raw] });
  }

  private gridLines(
    kind: 'x' | 'y',
    positions: number[],
    grid: WarLineChartGrid,
    p: { left: number; top: number; width: number; height: number },
  ): TemplateResult {
    const snap = (v: number) => Math.round(v - 0.5) + 0.5;
    const w = grid.width ?? 1;
    return svg`<g class="grid ${grid.layer === 'above' ? 'grid-above' : ''}" aria-hidden="true" data-grid=${kind}>
      ${positions.map((pos) => {
        const v = w % 2 ? snap(pos) : Math.round(pos);
        return kind === 'y'
          ? svg`<line class="grid-line" x1=${p.left} x2=${p.left + p.width} y1=${v} y2=${v} stroke=${grid.color ?? ''} stroke-width=${w} stroke-dasharray=${grid.dash ?? '4 4'} opacity=${grid.opacity ?? 1}></line>`
          : svg`<line class="grid-line" y1=${p.top} y2=${p.top + p.height} x1=${v} x2=${v} stroke=${grid.color ?? ''} stroke-width=${w} stroke-dasharray=${grid.dash ?? '4 4'} opacity=${grid.opacity ?? 1}></line>`;
      })}
    </g>`;
  }

  override render(): TemplateResult {
    const W = this.chartWidth;
    const showLegend = this.legendVisible && this.resolved.series.length > 0;
    const H = this.chartHeight - (showLegend ? LEGEND_HEIGHT : 0);
    const domain = this.domain();
    const cats = this.resolved.categories;
    const n = cats.length;
    const rot = this.xAxis?.labels?.rotation ?? 0;
    const yTexts = domain.ticks.map((t, i) => this.yLabel(t, i, domain));
    const xTexts = cats.map((c, i) => this.xLabel(c, i));
    const yLen = Math.max(0, ...yTexts.map((t) => t.length));
    const xLen = Math.max(0, ...xTexts.map((t) => t.length));
    const left = Math.max(36, Math.ceil(yLen * 6.6) + 14);
    const right = this.resolved.series.some((s) => s.visible && s.axis === 'y2')
      ? 52
      : 16;
    const top = 12;
    const rad = (Math.abs(rot) * Math.PI) / 180;
    const bottom = 26 + (rot ? Math.ceil(xLen * 6.4 * Math.sin(rad)) : 0);
    const pw = Math.max(10, W - left - right);
    const ph = Math.max(10, H - top - bottom);
    this.plot = { left, top, width: pw, height: ph };
    const edge = this.xAxis?.placement === 'edge';
    const xAt = (i: number) =>
      edge
        ? n > 1
          ? left + (i * pw) / (n - 1)
          : left + pw / 2
        : left + ((i + 0.5) * pw) / Math.max(1, n);
    const yAt = (v: number) =>
      top + ((domain.max - v) / (domain.max - domain.min)) * ph;

    const yGrid = { visible: true, ...this.yAxis?.grid };
    const xGrid = { visible: false, ...this.xAxis?.grid };
    const gridY = yGrid.visible
      ? this.gridLines('y', domain.ticks.map(yAt), yGrid, this.plot)
      : nothing;
    const gridX = xGrid.visible
      ? this.gridLines(
          'x',
          cats.map((_, i) => xAt(i)),
          xGrid,
          this.plot,
        )
      : nothing;
    const above = yGrid.layer === 'above' || xGrid.layer === 'above';

    const slot = n ? pw / n : pw;
    const skip =
      rot === 0 ? Math.max(1, Math.ceil((xLen * 6.4 + 8) / slot)) : 1;
    const activeIdx =
      this.active !== undefined && this.active < n ? this.active : undefined;
    const interactive = this.tooltipMode !== 'none' || this.keyboard;
    const a11yOn = this.accessibility?.enabled !== false;
    const name =
      this.accessibleName() || this.localize.message('lineChartNoName');
    const role = this.accessibility?.role ?? (interactive ? 'group' : 'img');
    const visible = this.resolved.series.filter((s) => s.visible);
    const live =
      activeIdx !== undefined ? this.liveText(activeIdx, domain) : '';

    const domain2 = this.resolved.series.some(
      (s) => s.visible && s.axis === 'y2',
    )
      ? this.domain('y2')
      : undefined;
    const yAt2 = (v: number) =>
      domain2
        ? top + ((domain2.max - v) / (domain2.max - domain2.min)) * ph
        : yAt(v);
    const tops = this.tops();
    const painted = [...this.resolved.series].sort(
      (a, b) => a.zIndex - b.zIndex,
    );
    const fillOf = (s: ResolvedSeries, layer: 'below' | 'above') => {
      if (!s.visible) return nothing;
      const at = s.axis === 'y2' ? yAt2 : yAt;
      const dom = s.axis === 'y2' && domain2 ? domain2 : domain;
      const topV = tops.get(s.id);
      const gid = `${this.uid}-${s.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
      const mk = (vals: readonly (number | null | undefined)[]) =>
        vals.map((v, i) =>
          v === null || v === undefined ? null : { x: xAt(i), y: at(v) },
        );
      const topPts = mk(s.points.map((p, i) => (topV ? topV[i] : p?.value)));
      const dim = this.emphasized !== undefined && this.emphasized !== s.id;
      const parts: unknown[] = [];
      const a = s.area;
      if (a && (a.layer ?? 'below') === layer) {
        const o = a.range;
        const cut = (pts: ReturnType<typeof mk>) =>
          o ? pts.map((p, i) => (i >= o[0] && i <= o[1] ? p : null)) : pts;
        const other = a.between
          ? this.resolved.series.find((t) => t.id === a.between)
          : undefined;
        const otherPts = other
          ? mk(other.points.map((p, i) => tops.get(other.id)?.[i] ?? p?.value))
          : undefined;
        const base = at(areaBaseline(a.baseline, dom));
        const bottom =
          otherPts ?? topPts.map((p) => (p ? { x: p.x, y: base } : null));
        const fillColor = a.color ?? s.color;
        const opts = { tension: s.tension, clamp: s.clamp };
        const common = `area ${s.id}`;
        const defs: unknown[] = [];
        let fill = `var(--war-linechart-area-${s.slot + 1}, ${fillColor})`;
        if (a.pattern) {
          const pid = `${gid}-pat`;
          const body =
            a.pattern === 'dots'
              ? svg`<circle cx="4" cy="4" r="1.5" fill=${fillColor}></circle>`
              : a.pattern === 'lines'
                ? svg`<path d="M0 4H8" stroke=${fillColor} stroke-width="1.5"></path>`
                : a.pattern === 'cross'
                  ? svg`<path d="M0 8L8 0M0 0L8 8" stroke=${fillColor} stroke-width="1"></path>`
                  : svg`<path d="M0 8L8 0" stroke=${fillColor} stroke-width="1.5"></path>`;
          defs.push(
            svg`<pattern id=${pid} patternUnits="userSpaceOnUse" width="8" height="8">${body}</pattern>`,
          );
          fill = `url(#${pid})`;
        } else if (a.threshold) {
          const st = valueStops({ threshold: a.threshold }, dom) ?? [];
          defs.push(
            svg`<linearGradient id=${`${gid}-th`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1=${top} y2=${top + ph}>${st.map((g) => svg`<stop offset=${g.offset} stop-color=${g.color}></stop>`)}</linearGradient>`,
          );
          fill = `url(#${gid}-th)`;
        } else if (a.gradient) {
          const g = a.gradient === true ? {} : a.gradient;
          const rad = (((g.angle ?? 90) - 90) * Math.PI) / 180;
          const x2 = 0.5 + Math.sin(rad) / 2;
          const y2 = 0.5 + Math.cos(rad) / 2;
          const stops = g.stops ?? [
            { offset: 0, color: fillColor },
            { offset: 1, color: fillColor },
          ];
          defs.push(
            svg`<linearGradient id=${`${gid}-fill`} x1=${1 - x2} y1=${1 - y2} x2=${x2} y2=${y2}>${stops.map((t, i) => svg`<stop offset=${t.offset} stop-color=${t.color} stop-opacity=${g.stops ? nothing : i === 0 ? 0.7 : 0}></stop>`)}</linearGradient>`,
          );
          fill = `url(#${gid}-fill)`;
        }
        const opacity = a.opacity ?? (a.gradient || a.pattern ? 1 : 0.2);
        if (a.signed && otherPts) {
          const polys = signedPolygons(cut(topPts), cut(otherPts));
          parts.push(
            svg`<path class="area signed" data-side="above" d=${polys.above} fill=${a.signed.above} fill-opacity=${opacity}></path><path class="area signed" data-side="below" d=${polys.below} fill=${a.signed.below} fill-opacity=${opacity}></path>`,
          );
        } else {
          const d = areaPath(
            cut(topPts),
            cut(bottom),
            s.curve,
            s.missing === 'connect',
            opts,
          );
          parts.push(
            svg`${defs}<path class=${common} part="area" d=${d} fill=${fill} fill-opacity=${opacity}></path>`,
          );
        }
      }
      if (layer === 'below')
        for (const [bi, b] of s.bands.entries()) {
          const e = this.bandOf(s, b);
          const d = areaPath(
            mk(e.high),
            mk(e.low),
            s.curve,
            s.missing === 'connect',
            {},
          );
          parts.push(
            svg`<path class="band" part="band" data-band=${bi} d=${d} fill=${b.color ?? s.color} fill-opacity=${b.opacity ?? 0.15}></path>`,
          );
        }
      return parts.length
        ? svg`<g class="fill-group ${dim ? 'dimmed' : ''}" data-fill=${s.id} aria-hidden="true">${parts}</g>`
        : nothing;
    };
    const fillsBelow = painted.map((s) => fillOf(s, 'below'));
    const fillsAbove = painted.map((s) => fillOf(s, 'above'));
    this.markPos = [];
    const mkRoot = this.markers ?? {};
    const totalPts = visible.reduce((a, s) => a + s.points.length, 0);
    const canvasOn =
      mkRoot.renderer === 'canvas' ||
      (mkRoot.renderer === 'auto' &&
        totalPts > (mkRoot.canvasThreshold ?? 2000));
    const lines = painted.map((s) => {
      if (!s.visible || s.noLine) return nothing;
      const at = s.axis === 'y2' ? yAt2 : yAt;
      const top1 = tops.get(s.id);
      const pts = s.points.map((p, i) => {
        const v = top1 ? top1[i] : (p?.value ?? null);
        return p && v !== null && v !== undefined
          ? { x: xAt(p.index), y: at(v) }
          : null;
      });
      const kept = s.decimate
        ? new Set(
            lineChartDecimate(
              pts.map((p) => (p ? p.y : null)),
              s.decimate,
            ),
          )
        : undefined;
      const shown = kept ? pts.filter((_, i) => kept.has(i)) : pts;
      const d = seriesPath(runs(shown, s.missing === 'connect'), s.curve, {
        tension: s.tension,
        clamp: s.clamp,
      });
      const st = s.stroke;
      const dash = dashArray(st.dash);
      const dim = this.emphasized !== undefined && this.emphasized !== s.id;
      const mk = s.markers;
      const valid = s.points.filter(
        (p): p is LinePoint => !!p && p.raw !== null,
      );
      const spacing = s.points.length > 1 ? pw / (s.points.length - 1) : pw;
      const sizes = mk.sizeField
        ? valid.map((p) => toNumber(readField(p.datum, mk.sizeField!)))
        : [];
      const sizeNums = sizes.filter((v): v is number => v !== null);
      const [sLo, sHi] = mk.sizeRange ?? [4, 16];
      const smin = Math.min(...sizeNums);
      const smax = Math.max(...sizeNums);
      const rawVals = valid.map((p) => p.raw!);
      const hl = mk.highlight;
      const lo = Math.min(...rawVals);
      const hi = Math.max(...rawVals);
      const marks = mk.visible
        ? valid.map((p, vi) => {
            const first = vi === 0;
            const last = vi === valid.length - 1;
            const isolated =
              s.points[p.index - 1]?.raw == null &&
              s.points[p.index + 1]?.raw == null;
            const special =
              (hl?.first && first) ||
              (hl?.last && last) ||
              (hl?.min && p.raw === lo) ||
              (hl?.max && p.raw === hi);
            const dense = !!mk.minSpacing && spacing < mk.minSpacing;
            if (dense && !special && !isolated) return nothing;
            let size = mk.size;
            const sv = sizes[vi];
            if (mk.sizeField && sv !== null && sv !== undefined)
              size =
                smax === smin
                  ? sLo
                  : sLo + ((sv - smin) / (smax - smin)) * (sHi - sLo);
            if (special) size *= hl?.scale ?? 1.6;
            const hc = !!mk.highContrast;
            if (hc) size = Math.max(size, 9);
            const cx = xAt(p.index);
            const cy = at(top1 ? (top1[p.index] ?? p.raw!) : p.raw!);
            const mctx = {
              seriesId: s.id,
              index: p.index,
              category: p.category,
              value: p.raw!,
              datum: p.datum,
            };
            const ov = lineChartMergeMarker(
              mk.style?.(mctx),
              lineChartPointMarker(p.datum),
            );
            const baseShape =
              hc && mk.shape === 'circle' && !mk.cycle
                ? LINE_CHART_HC_SHAPES[s.slot % LINE_CHART_HC_SHAPES.length]!
                : mk.shape;
            const shape = ov.shape ?? baseShape;
            size = ov.size ?? size;
            const fill = ov.fill ?? mk.fill ?? s.color;
            const stroke = ov.stroke ?? mk.stroke ?? undefined;
            const strokeWidth = ov.strokeWidth ?? (hc ? 2 : mk.strokeWidth);
            const isShown = ov.visible !== false;
            this.markPos.push({
              seriesId: s.id,
              index: p.index,
              x: cx,
              y: cy,
              r: size / 2,
              color: s.color,
              shape,
              fill,
              stroke,
              strokeWidth,
              visible: isShown,
            });
            if (!isShown || canvasOn) return nothing;
            const kind = special
              ? 'highlight'
              : isolated && dense
                ? 'isolated'
                : 'normal';
            return lineChartRenderMarker({
              shape,
              symbols: mk.symbols,
              custom: mk.render?.(mctx),
              cx,
              cy,
              size,
              fill,
              stroke,
              strokeWidth,
              opacity: ov.opacity ?? mk.opacity,
              kind,
              mode: mk.mode,
              seriesId: s.id,
              index: p.index,
              selected: this.selectedKeys.has(lineChartPointKey(s.id, p.index)),
              anim: mk.animation,
            });
          })
        : nothing;
      const flow = st.flow && this.animated && !!dash;
      const dom = s.axis === 'y2' && domain2 ? domain2 : domain;
      const vStops = valueStops(st, dom);
      const gid = `${this.uid}-${s.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
      const stops = vStops ?? st.gradient;
      const paint = stops ? `url(#${gid})` : s.color;
      const defs = stops
        ? svg`<defs><linearGradient id=${gid} gradientUnits="userSpaceOnUse" x1=${vStops ? 0 : left} x2=${vStops ? 0 : left + pw} y1=${vStops ? top : 0} y2=${vStops ? top + ph : 0}>${stops.map((g) => svg`<stop offset=${g.offset} stop-color=${g.color}></stop>`)}</linearGradient></defs>`
        : nothing;
      const stateStyle =
        this.emphasized === s.id
          ? st.states?.emphasized
          : dim
            ? st.states?.dimmed
            : undefined;
      const width = stateStyle?.width ?? st.width;
      const opacity = stateStyle?.opacity ?? st.opacity;
      const clipId = `${gid}-clip`;
      const rangeLines = st.ranges?.length
        ? st.ranges.map((r, ri) => {
            const x0 = xAt(r.from);
            const x1 = xAt(r.to);
            const rd = dashArray(r.stroke.dash);
            return svg`<clipPath id=${`${clipId}-${ri}`}><rect x=${x0} y=${top} width=${Math.max(0, x1 - x0)} height=${ph}></rect></clipPath><path class="line range" part="line" d=${d} stroke=${r.stroke.color ?? s.color} stroke-width=${r.stroke.width ?? width ?? nothing} stroke-opacity=${r.stroke.opacity ?? nothing} stroke-dasharray=${rd || nothing} clip-path=${`url(#${clipId}-${ri})`} data-range=${ri}></path>`;
          })
        : nothing;
      const segs = st.segment
        ? s.points.flatMap((p, i) => {
            const q = s.points[i + 1];
            if (!p || !q || p.value === null || q.value === null) return [];
            const o = st.segment!(
              { index: p.index, value: p.value },
              { index: q.index, value: q.value },
            );
            const sd = dashArray(o?.dash ?? st.dash);
            return [
              svg`<line class="line segment" part="line" x1=${xAt(p.index)} y1=${at(p.value)} x2=${xAt(q.index)} y2=${at(q.value)} stroke=${o?.color ?? s.color} stroke-width=${o?.width ?? width ?? nothing} stroke-dasharray=${sd || nothing}></line>`,
            ];
          })
        : nothing;
      if (st.segment)
        return svg`<g class="series" data-series=${s.id} aria-hidden="true">${segs}${marks}</g>`;
      return svg`<g class="series ${dim && !stateStyle ? 'dimmed' : ''} ${this.emphasized === s.id ? 'emphasized' : ''}" data-series=${s.id} aria-hidden="true">
        <path class="line ${this.animated && !flow ? 'draw' : ''} ${flow ? 'flow' : ''}" part="line" pathLength=${dash ? nothing : 1} d=${d} stroke=${paint} stroke-width=${width ?? nothing} stroke-opacity=${opacity ?? nothing} shape-rendering=${st.crisp ? 'crispEdges' : nothing} stroke-dasharray=${dash || nothing} stroke-dashoffset=${st.dashOffset ?? nothing} stroke-linecap=${st.cap ?? nothing} stroke-linejoin=${st.join ?? nothing} stroke-miterlimit=${st.miterLimit ?? nothing} data-curve=${s.curve} style=${`--war-linechart-duration:${this.duration}ms`}></path>${rangeLines}${defs}${marks}</g>`;
    });

    const activeMarks =
      activeIdx === undefined
        ? nothing
        : svg`<g class="active" aria-hidden="true"><line class="crosshair" x1=${xAt(activeIdx)} x2=${xAt(activeIdx)} y1=${top} y2=${top + ph}></line>
          ${visible.map((s) => {
            const p = s.points[activeIdx];
            return p && p.value !== null
              ? this.renderHover(
                  s,
                  xAt(activeIdx),
                  (s.axis === 'y2' ? yAt2 : yAt)(
                    tops.get(s.id)?.[activeIdx] ?? p.value,
                  ),
                  activeIdx,
                )
              : nothing;
          })}</g>`;

    const showY = !visible.length || visible.some((s) => s.axis === 'y');
    const yAxis = !showY
      ? nothing
      : svg`<g class="axis axis-y" part="axis" aria-hidden="true">
      <line class="axis-line" x1=${left} x2=${left} y1=${top} y2=${top + ph}></line>
      ${domain.ticks.map((t, i) => svg`<text x=${left - 8} y=${yAt(t)} dy="0.35em" text-anchor="end">${yTexts[i]}</text>`)}</g>`;
    const yAxis2 = domain2
      ? svg`<g class="axis axis-y2" part="axis" aria-hidden="true" data-axis="y2">
      <line class="axis-line" x1=${left + pw} x2=${left + pw} y1=${top} y2=${top + ph}></line>
      ${domain2.ticks.map((t, i) => svg`<text x=${left + pw + 6} y=${yAt2(t)} dy="0.35em" text-anchor="start">${this.yLabel(t, i, domain2)}</text>`)}</g>`
      : nothing;
    const base = top + ph;
    const xAxis = svg`<g class="axis axis-x" part="axis" aria-hidden="true">
      <line class="axis-line" x1=${left} x2=${left + pw} y1=${base} y2=${base}></line>
      ${cats.map((_, i) => {
        if (i % skip) return nothing;
        const x = xAt(i);
        const text = xTexts[i];
        if (!rot)
          return svg`<text x=${x} y=${base + 16} text-anchor="middle">${text}</text>`;
        const anchor = rot < 0 ? 'end' : 'start';
        return svg`<text x=${x} y=${base + 10} dy="0.35em" text-anchor=${anchor} transform=${`rotate(${rot} ${x} ${base + 10})`} data-rotation=${rot}>${text}</text>`;
      })}</g>`;

    const tip =
      activeIdx !== undefined && this.tooltipMode === 'shared'
        ? this.renderTooltip(activeIdx, domain, xAt(activeIdx), W)
        : nothing;

    return html`<div class="frame">
      ${keyed(
        this.version,
        html`<svg
          part="svg"
          width=${W}
          height=${H}
          viewBox="0 0 ${W} ${H}"
          role=${a11yOn ? role : 'presentation'}
          aria-label=${a11yOn ? name : nothing}
          aria-hidden=${a11yOn ? nothing : 'true'}
          tabindex=${a11yOn && this.keyboard ? '0' : nothing}
          @keydown=${this.onKey}
          @blur=${this.onLeave}
          @pointermove=${this.onMove}
          @click=${this.onClick}
          @pointerleave=${this.onLeave}
        >
          ${gridY}${gridX}${yAxis}${yAxis2}${xAxis}${fillsBelow}${lines}${fillsAbove}${above ? html`` : nothing}${activeMarks}
          <rect
            class="hit"
            x=${left}
            y=${top}
            width=${pw}
            height=${ph}
            aria-hidden="true"
          ></rect>
        </svg>`,
      )}
      ${
        canvasOn
          ? html`<canvas
              class="marker-canvas"
              part="marker-canvas"
              width=${W}
              height=${H}
              aria-hidden="true"
            ></canvas>`
          : nothing
      }
      ${this.renderSourceState()} ${tip}
      ${showLegend ? this.renderLegend() : nothing} ${this.renderTable(domain)}
      <div class="sr-only" role="status" aria-live="polite">
        ${this.keySeries ? this.announcement : live}
      </div>
    </div>`;
  }

  private renderSourceState(): TemplateResult | typeof nothing {
    const st = this.sourceState;
    if (!st || st.status === 'idle' || st.status === 'ready') return nothing;
    return st.status === 'loading'
      ? html`<div part="status" class="status" role="status">
          ${this.localize.message('lineChartLoading')}
        </div>`
      : html`<div part="status" class="status" role="alert">
          ${this.localize.message('lineChartError')}
          <button
            type="button"
            class="retry"
            @click=${() => void this.reload()}
          >
            ${this.localize.message('lineChartRetry')}
          </button>
        </div>`;
  }

  /** Series in legend order, preceded by a heading string where a group starts. */
  private legendEntries(): (string | ResolvedSeries)[] {
    const out: (string | ResolvedSeries)[] = [];
    const seen = new Set<string>();
    const grouped = this.resolved.series.some((s) => s.group);
    for (const s of this.resolved.series) {
      if (grouped && s.group && !seen.has(s.group)) {
        seen.add(s.group);
        out.push(s.group);
        for (const t of this.resolved.series)
          if (t.group === s.group) out.push(t);
      } else if (!s.group) out.push(s);
    }
    return out;
  }

  private legendKey(ev: KeyboardEvent, id: string): void {
    if (!ev.altKey || (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown')) return;
    ev.preventDefault();
    const at = this.resolved.series.findIndex((s) => s.id === id);
    this.moveSeries(id, at + (ev.key === 'ArrowUp' ? -1 : 1));
  }

  /** Legend icon: the series line with its marker shape, fill and stroke. */
  private legendIcon(id: string, color: string): TemplateResult {
    const rs = this.resolved.series.find((x) => x.id === id);
    const mk = rs?.markers;
    const plain =
      !mk ||
      (mk.shape === 'circle' &&
        !mk.symbols &&
        !mk.fill &&
        !mk.stroke &&
        !mk.highContrast &&
        !mk.cycle);
    if (!rs || !mk?.visible || mk.mode === 'never' || plain)
      return html`<span
        class="swatch"
        style="background:${color}"
        aria-hidden="true"
      ></span>`;
    const hc = mk.highContrast && mk.shape === 'circle' && !mk.cycle;
    const shape = hc
      ? LINE_CHART_HC_SHAPES[rs.slot % LINE_CHART_HC_SHAPES.length]!
      : mk.shape;
    const marker = lineChartRenderMarker({
      shape,
      symbols: mk.symbols,
      custom: undefined,
      cx: 12,
      cy: 6,
      size: Math.min(10, Math.max(6, mk.size)),
      fill: mk.fill ?? color,
      stroke: mk.stroke,
      strokeWidth: mk.strokeWidth,
      opacity: mk.opacity,
      kind: 'legend',
      cls: 'legend-marker',
      mode: 'always',
      seriesId: id,
      index: -1,
      selected: false,
      anim: undefined,
    });
    const dash = dashArray(rs.stroke.dash);
    return html`<svg
      class="swatch swatch-marker"
      part="legend-icon"
      width="24"
      height="12"
      viewBox="0 0 24 12"
      aria-hidden="true"
    >
      <line
        x1="0"
        x2="24"
        y1="6"
        y2="6"
        stroke=${color}
        stroke-width="2"
        stroke-dasharray=${dash || nothing}
      ></line>
      ${marker}
    </svg>`;
  }

  private renderLegend(): TemplateResult {
    return html`<ul
      class="legend"
      part="legend"
      aria-label=${this.localize.message('lineChartLegend')}
    >
      ${this.legendEntries().map((e) =>
        typeof e === 'string'
          ? html`<li class="legend-group" role="presentation" data-group=${e}>
              <button
                type="button"
                class="legend-group-button"
                @click=${() => this.toggleGroup(e)}
              >
                ${e}
              </button>
            </li>`
          : html`<li ?data-hidden=${!e.visible} data-series=${e.id}>
              <button
                type="button"
                class="legend-item"
                aria-pressed=${e.visible ? 'true' : 'false'}
                @click=${() => this.toggleSeries(e.id)}
                @mouseenter=${() => (this.emphasized = e.id)}
                @mouseleave=${() => (this.emphasized = undefined)}
                @focus=${() => (this.emphasized = e.id)}
                @blur=${() => (this.emphasized = undefined)}
                @keydown=${(ev: KeyboardEvent) => this.legendKey(ev, e.id)}
              >
                ${this.legendIcon(e.id, e.color)}${e.name}
              </button>
            </li>`,
      )}
    </ul>`;
  }

  private renderTooltip(
    index: number,
    domain: Domain,
    x: number,
    width: number,
  ): TemplateResult {
    const cat = this.resolved.categories[index] ?? '';
    const first = this.resolved.series.find(
      (s) => s.points[index]?.datum !== undefined,
    )?.points[index];
    let header = cat;
    const xf = this.tooltip?.xFormatter;
    if (xf) {
      try {
        header = String(xf(cat, first));
      } catch {
        /* keep the category */
      }
    }
    const flip = x > width / 2;
    const style = flip
      ? `right:${width - x + 12}px;top:12px`
      : `left:${x + 12}px;top:12px`;
    return html`<div
      class="tooltip"
      part="tooltip"
      style=${style}
      data-index=${index}
    >
      <b>${header}</b>
      ${this.resolved.series
        .filter((s) => s.visible)
        .map(
          (s) =>
            html`<div class="row" data-series=${s.id}>
              <span class="name"
                ><i class="dot" style="background:${s.color}"></i
                >${s.name}</span
              >
              <span class="value"
                >${this.valueText(s.points[index], s, domain)}</span
              >
            </div>`,
        )}
    </div>`;
  }

  private liveText(index: number, domain: Domain): string {
    const values = this.resolved.series
      .filter((s) => s.visible)
      .map((s) => `${s.name} ${this.valueText(s.points[index], s, domain)}`)
      .join(', ');
    return this.localize.message('lineChartPoint', {
      category: this.resolved.categories[index] ?? '',
      values,
    });
  }

  private renderTable(domain: Domain): TemplateResult {
    const visible = this.resolved.series.filter((s) => s.visible);
    return html`<table class="sr-only">
      <caption>
        ${this.localize.message('lineChartTable')}
      </caption>
      <thead>
        <tr>
          <th scope="col">${this.localize.message('lineChartCategory')}</th>
          ${visible.map((s) => html`<th scope="col">${s.name}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${this.resolved.categories.map(
          (c, i) =>
            html`<tr>
              <th scope="row">${c}</th>
              ${visible.map((s) => html`<td>${this.valueText(s.points[i], s, domain)}</td>`)}
            </tr>`,
        )}
      </tbody>
    </table>`;
  }
}

defineWarElement('line-chart', WarLineChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-line-chart': WarLineChart;
  }
}
