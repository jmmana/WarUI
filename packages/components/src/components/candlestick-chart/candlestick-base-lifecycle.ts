import { isAwaitingChunk, getSteadyPicture } from '../chart-kit/chart-pending.js';
import { groups } from './candlestick-groups.js';
import { html, nothing, type PropertyValues, type SVGTemplateResult } from 'lit';
import { WarChartElement, type ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { type WarCandlestickChartCandle } from './candle-data.js';
import type { WarCandlestickChartIndicator, WarCandlestickChartIndicatorResult } from './candle-indicators.js';
import type { WarCandlestickChartModules } from './candle-modules.js';
import type { CandlePaintItem } from './candle-canvas.js';
import type { CandleWorkerLike } from './candlestick-types.js';
import { getCandlestickChartHost } from './candlestick-host.js';
import { readServerData, createMarks, isAwaitingTransforms, shape } from './candlestick-data.js';
import { rendererUsed, paintCanvas, watch } from './candlestick-canvas.js';
import './candlestick-navigation.js';
import './candlestick-indicators-api.js';
import { renderPlot, renderRanges } from './candlestick-draw.js';

/** Campos privados, ciclo de vida de Lit, lectura/marcas, canvas y dibujo de `WarCandlestickChart`. */
export class CandlestickBaseLifecycle extends WarChartElement {
  private raw: WarCandlestickChartCandle[] = [];

  private series: WarCandlestickChartCandle[] = [];

  private window: WarCandlestickChartCandle[] = [];

  private start = 0;

  private warnings: string[] = [];

  private reported = '';

  private results = new Map<
    WarCandlestickChartIndicator,
    WarCandlestickChartIndicatorResult
  >();

  private lod = 1;

  private cost = 0;

  private renders = 0;

  private computed = 0;

  private paintItems: CandlePaintItem[] = [];

  private paintSize = { width: 0, height: 0 };

  private colorProbe: HTMLElement | undefined;

  private channel: CandleWorkerLike | undefined;

  private jobs = new Map<
    number,
    {
      indicator: WarCandlestickChartIndicator;
      key: string;
      candles: WarCandlestickChartCandle[];
    }
  >();

  private jobIds = 0;

  private jobTotal = 0;

  private jobDone = 0;

  private modules: Partial<WarCandlestickChartModules> = {};

  private pendingModules = new Map<string, Promise<void>>();

  private stats = { full: 0, incremental: 0, lastBars: 0, worker: 0 };

  private settled = new Map<
    WarCandlestickChartIndicator,
    {
      key: string;
      candles: WarCandlestickChartCandle[];
      result: WarCandlestickChartIndicatorResult;
    }
  >();

  private fired = new Set<string>();

  private announcedAt = { time: 0, price: 0 };

  private replayTimer: ReturnType<typeof setInterval> | undefined;

  private throttled: ReturnType<typeof setTimeout> | undefined;

  private lastPush = 0;

  private panes: { id: string; top: number; height: number }[] = [];

  private geometry = { x0: 0, slot: 1, width: 0, top: 0, height: 0 };

  private pointers = new Map<number, number>();

  private dragFrom: { x: number; offset: number } | null = null;

  private ids = 0;

  private pendingData: unknown[] | undefined;

  private priceOf: ((y: number) => number) | undefined;

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const ok = super.emit(name, detail, options);
    const alias = getCandlestickChartHost(this).eventMap?.[name] ?? getCandlestickChartHost(this).eventMap?.[`war-${name}`];
    if (alias)
      this.dispatchEvent(
        new CustomEvent<T>(alias, { detail, bubbles: true, composed: true }),
      );
    return ok;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    for (const name of getCandlestickChartHost(this).preload ?? []) void getCandlestickChartHost(this).loadModule(name);
    this.disposables.add(() => {
      getCandlestickChartHost(this).replayStop();
      getCandlestickChartHost(this).cancel();
      clearTimeout(getCandlestickChartHost(this).throttled);
      groups.get(getCandlestickChartHost(this).syncGroup)?.delete(getCandlestickChartHost(this));
    });
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (!getCandlestickChartHost(this).hydrated) this.readServerData();
    // New data is the moment to ask again for a chunk that failed to load.
    if (changed.has('data')) this.requestUpdate();
    super.willUpdate(changed);
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    getCandlestickChartHost(this).renders++;
    this.paintCanvas();
    if (!getCandlestickChartHost(this).hydrated && getCandlestickChartHost(this).series.length) {
      getCandlestickChartHost(this).hydrated = true;
      if (getCandlestickChartHost(this).staticFallback)
        this.querySelectorAll(':scope > [slot="static"]').forEach((n) =>
          n.remove(),
        );
    }
    if (changed.has('syncGroup')) {
      const old = changed.get('syncGroup') as string | undefined;
      if (old) groups.get(old)?.delete(getCandlestickChartHost(this));
      if (getCandlestickChartHost(this).syncGroup)
        groups.set(
          getCandlestickChartHost(this).syncGroup,
          (groups.get(getCandlestickChartHost(this).syncGroup) ?? new Set()).add(getCandlestickChartHost(this)),
        );
    }
    if (
      getCandlestickChartHost(this).syncGroup &&
      (changed.has('offset') || changed.has('visibleCount')) &&
      changed.get('offset') !== undefined
    )
      for (const other of groups.get(getCandlestickChartHost(this).syncGroup) ?? [])
        if (
          other !== getCandlestickChartHost(this) &&
          (other.offset !== getCandlestickChartHost(this).offset ||
            other.visibleCount !== getCandlestickChartHost(this).visibleCount)
        ) {
          other.offset = getCandlestickChartHost(this).offset;
          other.visibleCount = getCandlestickChartHost(this).visibleCount;
        }
  }

  override render() {
    return html`${this.renderRanges()}<slot name="toolbar"></slot
      >${super.render()}${
        getCandlestickChartHost(this).summary
          ? html`<p part="summary" style="font-size:0.85em">
              ${getCandlestickChartHost(this).getSummary()}
            </p>`
          : nothing
      }`;
  }

  protected override draw(marks: WarChartMark[], box: ChartBox,): SVGTemplateResult {
    const isAwaiting = this.isAwaitingData() || isAwaitingChunk(this, getCandlestickChartHost(this).compare?.length);
    return getSteadyPicture(this, isAwaiting, () => renderPlot(getCandlestickChartHost(this), marks, box));
  }

  /** True while the candles cannot be built as asked. */
  private isAwaitingData(): boolean {
    const isTransformed = isAwaitingTransforms(getCandlestickChartHost(this), this.data.length);
    return isAwaitingChunk(this, getCandlestickChartHost(this).trades || isTransformed);
  }

  private renderRanges() { return renderRanges(getCandlestickChartHost(this)); }

  /** Reads `<script type="application/json" data-war-candles>` sent by a server. */
  private readServerData(): void { readServerData(getCandlestickChartHost(this)); }

  protected override buildMarks(records: unknown[]): WarChartMark[] {
    // The candles on screen stay until the chunk that rebuilds them arrives.
    if (this.marks.length && this.isAwaitingData()) return this.marks;
    return createMarks(getCandlestickChartHost(this), records);
  }

  protected override hasNoData(): boolean {
    return !this.isAwaitingData() && super.hasNoData();
  }

  private shape(c: WarCandlestickChartCandle[]): WarCandlestickChartCandle[] { return shape(getCandlestickChartHost(this), c); }

  /** The painter used for a window of `count` candles. */
  rendererUsed(count = this.window.length): 'svg' | 'canvas' { return rendererUsed(getCandlestickChartHost(this), count); }

  /** Puts the candles on the canvas, creating or removing it as needed. */
  private paintCanvas(): void { paintCanvas(getCandlestickChartHost(this)); }

  private watch(shown: WarCandlestickChartCandle[]): void { watch(getCandlestickChartHost(this), shown); }
}
