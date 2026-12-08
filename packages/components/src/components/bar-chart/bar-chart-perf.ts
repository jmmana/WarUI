/** Wires large-data options into the chart: pipeline, painting and stats. */
import { html, nothing, svg } from 'lit';
import {
  barAt,
  paintRects,
  paintWebgl,
  type Rect,
} from './bar-chart-canvas.js';
import { runCrunch, crunch, type CrunchResult } from './bar-chart-crunch.js';
import type { Geometry } from './bar-chart-annotations.js';
import type { BarShape } from './bar-chart-layout.js';
import {
  chooseMode,
  detect,
  fromColumns,
  isColumns,
  reduceTopN,
  rowsFrom,
  taskFor,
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
}

type Row = Record<string, unknown>;

export class PerfController {
  mode: WarBarChartRenderMode = 'svg';
  offset = 0;
  page = 0;
  dataVersion = 0;
  stats: WarBarChartRenderStats | undefined;
  readonly pipelineStats = { hits: 0, misses: 0 };
  private started = 0;
  private drawn = Infinity;
  private frame = 0;
  private fellBack = '';
  private total = 0;
  private level = 0;
  private viewKey = '';
  private cache: { key: unknown[]; rows: unknown } | undefined;
  private worked: { key: string; result: CrunchResult } | undefined;
  private requested = '';
  private lossHooked = new WeakSet<HTMLCanvasElement>();
  private reported = '';
  private offscreens = new WeakMap<HTMLCanvasElement, Worker>();

  constructor(private readonly host: PerfHost) {}

  private get perf(): WarBarChartPerformance {
    return this.host.perf ?? {};
  }
  private get pipeline(): WarBarChartDataPipeline {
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

  private reduce(source: Row[]): Row[] {
    const { categoryKey: category, valueKey: value } = this.host;
    const options = this.pipeline;
    let rows = source;
    if (options.topN) {
      const result = reduceTopN(rows, options.topN, category, value);
      rows = result.rows;
      if (result.merged) this.report('aggregate', { merged: result.merged });
    }
    const width = this.host.chartWidth;
    const task = taskFor(
      options,
      options.binning || options.decimation || options.lod
        ? rows.map((r) => Number(r[value]) || 0)
        : [],
      width,
      rows.length,
    );
    if (task) {
      const result = this.compute(task, rows.length);
      // A short preview stands in while the worker runs.
      if (!result) rows = rows.slice(0, 100);
      else {
        if (task.op === 'group' && task.size !== this.level) {
          this.level = task.size;
          this.report('level-change', { size: task.size });
        } else if (task.op !== 'group')
          this.report(task.op === 'bin' ? 'bin' : 'decimate', {
            input: rows.length,
            output: result.values.length,
          });
        rows = rowsFrom(task, result, rows, category, value);
      }
    }
    this.total = rows.length;
    const virtual = options.virtualization;
    if (!virtual?.enabled) return rows;
    const size = Math.max(1, Math.floor(width / (virtual.barBandSize ?? 32)));
    const over = virtual.overscan ?? 0;
    this.offset = Math.max(0, Math.min(this.offset, rows.length - size));
    const start = Math.max(0, this.offset - over);
    const view = `${this.offset}:${size}`;
    if (view !== this.viewKey) {
      this.viewKey = view;
      this.report('virtual-range', {
        start: this.offset,
        end: this.offset + size,
        total: rows.length,
      });
    }
    return rows.slice(start, this.offset + size + over);
  }

  /** Runs here, or in a worker for large inputs. */
  private compute(
    task: Parameters<typeof crunch>[0],
    count: number,
  ): CrunchResult | undefined {
    const worker = this.pipeline.worker;
    if (!worker?.enabled || count < (worker.minRows ?? 5000))
      return crunch(task);
    const key = JSON.stringify([
      task.op,
      count,
      this.host.chartWidth,
      this.dataVersion,
    ]);
    if (this.worked?.key === key) return this.worked.result;
    if (this.requested !== key) {
      this.requested = key;
      const started = performance.now();
      void runCrunch(task, worker).then((result) => {
        this.worked = { key, result };
        this.cache = undefined;
        this.report('worker-task', {
          op: task.op,
          inWorker: result.inWorker,
          ms: performance.now() - started,
        });
        this.host.requestUpdate();
      });
    }
    return this.worked?.result;
  }

  private report(name: string, detail: object): void {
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
    const { wanted, mode } = chooseMode(this.perf, bars, this.capabilities());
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
    if (this.mode === 'svg') return nothing;
    const g = this.host.geometry;
    const width = this.host.chartWidth;
    const height = g.plot.y + g.plot.height + 40;
    return svg`<foreignObject x="0" y="0" width=${width} height=${height}
      style="pointer-events:none">
      ${
        // A canvas keeps its first context type, so each mode has its own.
        this.mode === 'webgl'
          ? html`<canvas
              class="paint webgl"
              style="width:${width}px;height:${height}px"
            ></canvas>`
          : html`<canvas
              class="paint"
              style="width:${width}px;height:${height}px"
            ></canvas>`
      }
    </foreignObject>`;
  }

  private ratio(): number {
    return Math.min(
      this.perf.maxPixelRatio ?? Infinity,
      this.perf.pixelRatio ?? globalThis.devicePixelRatio ?? 1,
    );
  }

  private rects(shapes: BarShape[]): Rect[] {
    const probe = document.createElement('span');
    this.host.element.shadowRoot!.append(probe);
    const resolved = new Map<string, string>();
    const rects = shapes.map((shape) => {
      const raw = this.host.color(shape);
      let color = resolved.get(raw);
      if (!color) {
        probe.style.color = raw;
        color = getComputedStyle(probe).color || raw;
        resolved.set(raw, color);
      }
      const { x, y, width, height } = shape;
      return { x, y, width, height, color };
    });
    probe.remove();
    return rects;
  }

  private paint(shapes: BarShape[]): void {
    const canvas =
      this.host.element.shadowRoot?.querySelector<HTMLCanvasElement>('.paint');
    if (!canvas) return;
    const ratio = this.ratio();
    const width = parseFloat(canvas.style.width);
    const height = parseFloat(canvas.style.height);
    const rects = this.rects(shapes);
    const key = `${ratio}`;
    if (canvas.dataset.ratio !== key) {
      canvas.dataset.ratio = key;
      this.report('pixel-ratio-change', { ratio });
    }
    if (this.perf.offscreen?.enabled && this.mode === 'canvas') {
      if (this.paintOffscreen(canvas, rects, ratio, width, height)) return;
    }
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    if (this.mode === 'webgl') {
      this.hookContext(canvas);
      const gl = canvas.getContext(
        'webgl2',
        this.perf.webgl,
      ) as WebGL2RenderingContext | null;
      if (gl) paintWebgl(gl, rects, width, height);
      return;
    }
    const context = canvas.getContext('2d');
    if (context) paintRects(context, rects, ratio, width, height);
  }

  private paintOffscreen(
    canvas: HTMLCanvasElement,
    rects: Rect[],
    ratio: number,
    width: number,
    height: number,
  ): boolean {
    let worker = this.offscreens.get(canvas);
    const message = { rects, ratio, width, height };
    if (!worker) {
      if (
        !this.capabilities().offscreen ||
        !canvas.transferControlToOffscreen
      ) {
        this.report('offscreen-fallback', { reason: 'unsupported' });
        return false;
      }
      try {
        const url = URL.createObjectURL(
          new Blob(
            [
              `const paint=${paintRects.toString()};let canvas;onmessage=({data:d})=>{if(d.canvas){canvas=d.canvas;return}canvas.width=d.width*d.ratio;canvas.height=d.height*d.ratio;paint(canvas.getContext('2d'),d.rects,d.ratio,d.width,d.height)}`,
            ],
            { type: 'text/javascript' },
          ),
        );
        worker = new Worker(url);
        const offscreen = canvas.transferControlToOffscreen();
        worker.postMessage({ canvas: offscreen }, [offscreen]);
        this.offscreens.set(canvas, worker);
        canvas.dataset.offscreen = 'true';
      } catch (error) {
        this.report('offscreen-fallback', { reason: String(error) });
        return false;
      }
    }
    worker.postMessage(message);
    return true;
  }

  private hookContext(canvas: HTMLCanvasElement): void {
    if (this.lossHooked.has(canvas)) return;
    this.lossHooked.add(canvas);
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      this.report('context-lost', {});
    });
    canvas.addEventListener('webglcontextrestored', () => {
      this.report('context-restored', {});
      this.host.requestUpdate();
    });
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
    return barAt(g.shapes, x, y, g.horizontal);
  }

  /** Paints, measures and continues a progressive render. */
  finish(): void {
    const g = this.host.geometry;
    if (!g) return;
    const total = g.shapes.length;
    const shown = this.limit(total);
    if (this.mode !== 'svg') this.paint(g.shapes.slice(0, shown));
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
    const { describe, tablePageSize } = this.pipeline;
    if (!describe && !tablePageSize) return '';
    const stats = {
      count: values.length,
      min: values.reduce((a, b) => Math.min(a, b), Infinity),
      max: values.reduce((a, b) => Math.max(a, b), -Infinity),
      trend:
        (values.at(-1) ?? 0) > (values[0] ?? 0)
          ? 'rising'
          : (values.at(-1) ?? 0) < (values[0] ?? 0)
            ? 'falling'
            : 'flat',
    };
    return (
      describe?.(stats) ??
      `${stats.count} bars from ${stats.min} to ${stats.max}, ${stats.trend}.`
    );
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
    const size = this.pipeline.tablePageSize;
    if (!size) return nothing;
    const pages = Math.ceil(count / size);
    const go = (page: number) => () => {
      this.page = page;
      this.host.requestUpdate();
    };
    return html`<div class="table-pager">
      <button type="button" ?disabled=${!this.page} @click=${go(this.page - 1)}>
        Previous
      </button>
      <span>Page ${this.page + 1} of ${pages}</span>
      <button
        type="button"
        ?disabled=${this.page >= pages - 1}
        @click=${go(this.page + 1)}
      >
        Next
      </button>
    </div>`;
  }

  controls() {
    const virtual = this.pipeline.virtualization;
    return html`${
      this.perf.showPerfOverlay
        ? html`<output class="perf-overlay"></output>`
        : nothing
    }
    ${
      virtual?.enabled
        ? html`<input
            type="range"
            class="virtual-scroll"
            aria-label="Scroll categories"
            min="0"
            max=${Math.max(0, this.total - 1)}
            .value=${String(this.offset)}
            @input=${(e: Event) =>
              this.scrollTo(Number((e.target as HTMLInputElement).value))}
          />`
        : nothing
    }`;
  }
}
