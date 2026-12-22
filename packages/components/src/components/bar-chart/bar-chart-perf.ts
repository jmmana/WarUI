/** Wires large-data options into the chart: pipeline, painting and stats. */
import { nothing } from 'lit';
import {
  formatSummary,
  renderControls,
  renderPager,
} from './bar-chart-perf-view.js';
import { getBarAt } from './bar-chart-hit.js';
/** The lazy painting code, see `features/canvas.ts`. */
type CanvasParts = typeof import('./features/canvas.js');
import type { CrunchResult } from './bar-chart-crunch.js';
import { computeRows } from './bar-chart-perf-reduce.js';
import type { Geometry } from './bar-chart-annotations.js';
import type { BarShape } from './bar-chart-layout.js';
import {
  chooseMode,
  detect,
  fromColumns,
  isColumns,
} from './bar-chart-perf-rules.js';
import type {
  WarBarChartCapabilities,
  WarBarChartDataPipeline,
  WarBarChartPerformance,
  WarBarChartRenderMode,
  WarBarChartRenderStats,
} from './bar-chart-perf-types.js';

export interface PerfHost {
  readonly perf: WarBarChartPerformance | undefined;
  readonly pipeline: WarBarChartDataPipeline | undefined;
  readonly categoryKey: string;
  readonly valueKey: string;
  readonly geometry: Geometry;
  readonly element: HTMLElement;
  readonly chartWidth: number;
  emit: (name: string, detail: unknown) => boolean;
  color: (shape: BarShape) => string;
  requestUpdate: () => void;
  /** Undefined until the canvas feature has loaded. */
  parts: () => CanvasParts | undefined;
}

type Row = Record<string, unknown>;

export class PerfController {
  mode: WarBarChartRenderMode = 'svg';
  offset = 0;
  page = 0;
  dataVersion = 0;
  stats: WarBarChartRenderStats | undefined;
  readonly pipelineStats = { hits: 0, misses: 0 };
  started = 0;
  drawn = Infinity;
  frame = 0;
  fellBack = '';
  total = 0;
  level = 0;
  viewKey = '';
  cache: { key: unknown[]; rows: unknown } | undefined;
  worked: { key: string; result: CrunchResult } | undefined;
  requested = '';
  lossHooked = new WeakSet<HTMLCanvasElement>();
  reported = '';
  offscreens = new WeakMap<HTMLCanvasElement, Worker>();

  constructor(readonly host: PerfHost) {}

  get perf(): WarBarChartPerformance {
    return this.host.perf ?? {};
  }
  get pipeline(): WarBarChartDataPipeline {
    return this.host.pipeline ?? {};
  }

  capabilities(): WarBarChartCapabilities {
    return { ...detect(), ...this.perf.forceCapabilities };
  }

  start(): void {
    this.started = performance.now();
  }

  invalidate(): void {
    this.cache = undefined;
    this.dataVersion += 1;
    this.host.requestUpdate();
  }

  /** The rows to lay out: columns expanded, then reduced and windowed. */
  prepare(data: unknown): unknown {
    const { categoryKey: category, valueKey: value } = this.host;
    const width = this.host.chartWidth;
    const key = [data, this.host.pipeline, category, value, width, this.offset];
    const memo = this.perf.memoization !== false;
    if (
      memo &&
      this.cache &&
      this.cache.key.every((part, i) => part === key[i])
    ) {
      this.pipelineStats.hits += 1;
      return this.cache.rows;
    }
    this.pipelineStats.misses += 1;
    let rows: unknown = isColumns(data)
      ? fromColumns(data, category, value)
      : data;
    if (Array.isArray(rows)) rows = this.reduce(rows as Row[]);
    this.cache = { key, rows };
    return rows;
  }

  reduce(source: Row[]): Row[] {
    return computeRows(this, source);
  }

  report(name: string, detail: object): void {
    queueMicrotask(() => this.host.emit(name, detail));
  }

  scrollTo(index: number): void {
    this.offset = Math.max(0, Math.round(index));
    this.host.requestUpdate();
  }

  wheel(event: WheelEvent): boolean {
    if (!this.pipeline.virtualization?.enabled) return false;
    event.preventDefault();
    const delta = event.deltaX || event.deltaY;
    this.scrollTo(this.offset + Math.sign(delta) * 3);
    return true;
  }

  /** Picks the render mode for the bar count and announces downgrades. */
  select(bars: number): WarBarChartRenderMode {
    const chosen = chooseMode(this.perf, bars, this.capabilities());
    const { wanted } = chosen;
    // Without the painter (still loading, or failed) the bars stay in SVG.
    const mode = this.host.parts() ? chosen.mode : 'svg';
    if (mode !== this.mode) {
      this.report('render-mode-change', { previous: this.mode, mode });
      this.mode = mode;
    }
    const fell = wanted === mode ? '' : `${wanted}>${mode}`;
    if (fell && fell !== this.fellBack)
      this.report('fallback', { from: wanted, to: mode });
    this.fellBack = fell;
    return mode;
  }

  /** Bars still to be shown as SVG during a progressive render. */
  limit(bars: number): number {
    const progressive = this.perf.progressive;
    if (!progressive?.enabled) return bars;
    const chunk = progressive.chunkSize ?? 500;
    if (this.drawn === Infinity) this.drawn = chunk;
    return Math.min(bars, this.drawn);
  }

  /** True when animation must stop to stay within budget. */
  still(bars: number): boolean {
    const animation = this.perf.animation;
    if (!animation) return false;
    return (
      bars > (animation.maxBars ?? Infinity) ||
      Boolean(animation.adaptive && this.stats?.overBudget)
    );
  }

  canvas() {
    return this.host.parts()?.renderCanvas(this) ?? nothing;
  }

  /** Loses and restores the GPU context, to try the recovery. */
  simulateContextLoss(restoreAfter = 100): boolean {
    const lose = this.host.element.shadowRoot
      ?.querySelector<HTMLCanvasElement>('.paint.webgl')
      ?.getContext('webgl2')
      ?.getExtension('WEBGL_lose_context');
    if (!lose) return false;
    lose.loseContext();
    setTimeout(() => lose.restoreContext(), restoreAfter);
    return true;
  }

  hit(x: number, y: number): BarShape | undefined {
    const g = this.host.geometry;
    return getBarAt(g.shapes, x, y, g.horizontal);
  }

  /** Paints, measures and continues a progressive render. */
  finish(): void {
    const g = this.host.geometry;
    if (!g) return;
    const total = g.shapes.length;
    const shown = this.limit(total);
    if (this.mode !== 'svg') this.host.parts()?.renderShapes(this, g.shapes.slice(0, shown));
    if (this.perf.progressive?.enabled && shown < total && !this.frame)
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.drawn = shown + (this.perf.progressive?.chunkSize ?? 500);
        this.report('progress', { drawn: Math.min(this.drawn, total), total });
        this.host.requestUpdate();
      });
    if (!this.host.perf) return;
    const renderMs = performance.now() - this.started;
    this.stats = {
      mode: this.mode,
      bars: total,
      renderMs,
      overBudget: renderMs > (this.perf.budgetMs ?? Infinity),
    };
    const key = `${this.mode}:${total}:${this.dataVersion}`;
    if (key !== this.reported) {
      this.reported = key;
      this.report('perf-stats', this.stats);
    }
    const overlay =
      this.host.element.shadowRoot?.querySelector('.perf-overlay');
    if (overlay)
      overlay.textContent = `${this.mode} · ${total} bars · ${renderMs.toFixed(1)}ms${this.stats.overBudget ? ' over budget' : ''}`;
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  summary(values: number[]): string {
    return formatSummary(this, values);
  }

  /** The rows of the current table page. */
  paged<T>(rows: T[]): T[] {
    const size = this.pipeline.tablePageSize;
    if (!size) return rows;
    this.page = Math.max(
      0,
      Math.min(this.page, Math.ceil(rows.length / size) - 1),
    );
    return rows.slice(this.page * size, (this.page + 1) * size);
  }

  pager(count: number) {
    return renderPager(this, count);
  }

  controls() {
    return renderControls(this);
  }
}
