import {
  html,
  nothing,
  svg,
  type PropertyDeclarations,
  type PropertyValues,
  type SVGTemplateResult,
} from 'lit';
import { defineWarElement } from '../../base/registration.js';
import {
  seriesColor,
  WarChartElement,
  type ChartBox,
} from '../chart-kit/chart-element.js';
import type {
  WarChartMark,
  WarChartState,
  WarChartTableData,
} from '../chart-kit/chart-types.js';
import {
  adjust,
  defaultFields,
  fromTrades,
  merge,
  readCandles,
  resample,
  validate,
  type WarCandlestickChartCandle,
  type WarCandlestickChartAdjustment,
  type WarCandlestickChartFields,
} from './candle-data.js';
import {
  computeIndicator,
  type WarCandlestickChartIndicator,
  type WarCandlestickChartIndicatorResult,
} from './candle-indicators.js';
import {
  moduleLoaders,
  type WarCandlestickChartModuleName,
  type WarCandlestickChartModules,
} from './candle-modules.js';
import type { WarCandlestickChartPattern } from './candle-patterns.js';
import { paintCandles, type CandlePaintItem } from './candle-canvas.js';
import { sameCandles, updateTail } from './candle-incremental.js';
import {
  isTransferable,
  type CandleWorkerReply,
  type CandleWorkerRequest,
} from './candle-worker-core.js';
import {
  candlestickEvents,
  type WarCandlestickChartEventMap,
} from './candle-types.js';

export type WarCandlestickChartType =
  | 'candles'
  | 'hollow'
  | 'ohlc'
  | 'hlc'
  | 'heikin'
  | 'renko'
  | 'range'
  | 'linebreak'
  | 'line'
  | 'area'
  | 'baseline';
export type WarCandlestickChartScale = 'linear' | 'log' | 'percent' | 'indexed';
export type WarCandlestickChartTool =
  'none' | 'trend' | 'hline' | 'vline' | 'fib' | 'zone' | 'note' | 'measure';
export interface WarCandlestickChartDrawing {
  id: string;
  type: Exclude<WarCandlestickChartTool, 'none'>;
  points: { time: number; price: number }[];
  text?: string;
  locked?: boolean;
  hidden?: boolean;
}
export interface WarCandlestickChartMarker {
  time: string | number;
  text: string;
  position?: 'above' | 'below';
}
export interface WarCandlestickChartOrder {
  price: number;
  side: 'buy' | 'sell';
  label?: string;
}
export interface WarCandlestickChartAlert {
  id: string;
  /** Indicator id, or `price`. */
  source: string;
  condition: 'above' | 'below' | 'crosses-above' | 'crosses-below';
  level: number;
}
export interface WarCandlestickChartSession {
  /** Local start and end, such as `09:30`. */
  start: string;
  end: string;
  /** Dates (`YYYY-MM-DD`) when the market is closed. */
  holidays?: string[];
  weekends?: boolean;
}
export interface WarCandlestickChartSeries {
  name: string;
  data: unknown[];
}
export interface WarCandlestickChartView extends WarChartState {
  offset: number;
  count: number;
}

const colorsOf = {
  western: ['var(--war-color-success)', 'var(--war-color-danger)'],
  eastern: ['var(--war-color-danger)', 'var(--war-color-success)'],
  accessible: ['var(--war-color-info)', 'var(--war-color-warning)'],
} as const;
const need: Record<string, number> = {
  trend: 2,
  fib: 2,
  zone: 2,
  measure: 2,
  hline: 1,
  vline: 1,
  note: 1,
};
/** The smallest part of a worker the chart relies on. */
export interface CandleWorkerLike {
  postMessage(message: CandleWorkerRequest): void;
  addEventListener(
    type: 'message',
    listener: (event: { data: CandleWorkerReply }) => void,
  ): void;
  terminate?(): void;
}

const ownPane = new Set(['rsi', 'macd', 'stochastic', 'atr']);
const shapeTypes = new Set(['heikin', 'renko', 'range', 'linebreak']);
const groups = new Map<string, Set<WarCandlestickChart>>();

/**
 * Candlestick chart with indicators, panes, drawings and live updates.
 *
 * @element war-candlestick-chart
 * @fires {CustomEvent} war-item-click - A candle was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a candle.
 * @fires {CustomEvent} war-item-menu - Context menu of a candle (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-range-change - The shown part of the history changed.
 * @fires {CustomEvent} war-drawing-add - A drawing was completed.
 * @fires {CustomEvent} war-drawing-change - A drawing was removed or changed.
 * @fires {CustomEvent} war-alert - An alert condition became true.
 * @fires {CustomEvent} war-lod-change - Candles are being merged for speed.
 * @fires {CustomEvent} war-data-warning - The data has problems.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - `source` delivered records.
 * @fires {CustomEvent} war-module-loaded - An optional module arrived.
 * @fires {CustomEvent} war-progress - Worker computation advanced or was cancelled.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot header - Content above the chart.
 * @slot footer - Content below the chart.
 * @slot toolbar - Extra controls above the chart.
 * @slot static - Server-drawn fallback, removed once the chart has drawn.
 * @csspart mark - One candle.
 * @csspart axis - Price and time labels.
 * @csspart ranges - The range buttons.
 * @csspart pane - One pane.
 * @csspart crosshair - The crosshair.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @cssprop --war-candle-up - Colour of rising candles.
 * @cssprop --war-candle-down - Colour of falling candles.
 */
export class WarCandlestickChart extends WarChartElement {
  /** Typed listeners: the event name decides the type of `detail`. */
  declare addEventListener: {
    <K extends keyof WarCandlestickChartEventMap>(
      type: K,
      listener: (event: CustomEvent<WarCandlestickChartEventMap[K]>) => void,
      options?: boolean | AddEventListenerOptions,
    ): void;
    (
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | AddEventListenerOptions,
    ): void;
  };

  static override properties: PropertyDeclarations = {
    fields: { attribute: false },
    adapter: { attribute: false },
    trades: { attribute: false },
    tradeFrame: { type: String, attribute: 'trade-frame' },
    adjustments: { attribute: false },
    repair: { type: Boolean },
    chartType: { type: String, attribute: 'chart-type', reflect: true },
    timeframe: { type: String },
    weekStart: { type: Number, attribute: 'week-start' },
    fiscalStart: { type: Number, attribute: 'fiscal-start' },
    session: { attribute: false },
    timeZone: { type: String, attribute: 'time-zone' },
    hourCycle: { type: String, attribute: 'hour-cycle' },
    brick: { type: Number },
    maxHistory: { type: Number, attribute: 'max-history' },
    maxCandles: { type: Number, attribute: 'max-candles' },
    maxUpdateRate: { type: Number, attribute: 'max-update-rate' },
    symbol: { type: String },
    marketColors: { type: String, attribute: 'market-colors' },
    upColor: { type: String, attribute: 'up-color' },
    downColor: { type: String, attribute: 'down-color' },
    brandColor: { type: String, attribute: 'brand-color' },
    seriesColors: { attribute: false },
    candleColor: { attribute: false },
    colorBy: { type: String, attribute: 'color-by' },
    directionCues: { type: Boolean, attribute: 'direction-cues' },
    bodyWidth: { type: Number, attribute: 'body-width' },
    wickWidth: { type: Number, attribute: 'wick-width' },
    equivolume: { type: Boolean },
    lastPrice: { type: Boolean, attribute: 'last-price' },
    scaleType: { type: String, attribute: 'scale-type' },
    priceAxis: { type: String, attribute: 'price-axis' },
    priceRange: { attribute: false },
    margin: { type: Number },
    futureBars: { type: Number, attribute: 'future-bars' },
    volumeMode: { type: String, attribute: 'volume-mode' },
    paneWeights: { attribute: false },
    showGrid: { type: Boolean, attribute: 'show-grid' },
    sessionLines: { type: Boolean, attribute: 'session-lines' },
    watermark: { type: String },
    compare: { attribute: false },
    indicators: { attribute: false },
    alerts: { attribute: false },
    drawings: { attribute: false },
    tool: { type: String, reflect: true },
    magnet: { type: Boolean },
    toolKeys: { type: Boolean, attribute: 'tool-keys' },
    markers: { attribute: false },
    orders: { attribute: false },
    findPatterns: { type: Boolean, attribute: 'find-patterns' },
    visibleCount: { type: Number, attribute: 'visible-count' },
    offset: { type: Number },
    zoomable: { type: Boolean },
    navigator: { type: Boolean },
    ranges: { attribute: false },
    ohlcLegend: { type: Boolean, attribute: 'ohlc-legend' },
    crosshair: { type: Boolean },
    replayAt: { attribute: false },
    syncGroup: { type: String, attribute: 'sync-group' },
    candleTemplate: { type: String, attribute: 'candle-template' },
    summary: { type: Boolean },
    announceThreshold: { type: Number, attribute: 'announce-threshold' },
    announceInterval: { type: Number, attribute: 'announce-interval' },
    names: { attribute: false },
    eventMap: { attribute: false },
    renderer: { type: String },
    autoThreshold: { type: Number, attribute: 'auto-threshold' },
    worker: { type: Boolean },
    workerFactory: { attribute: false },
    preload: { attribute: false },
    incremental: { type: Boolean },
    staticFallback: { type: Boolean, attribute: 'static-fallback' },
    hydrated: { type: Boolean, reflect: true },
    tooltipTemplate: { attribute: false },
    legendTemplate: { attribute: false },
    tabularNumbers: { type: Boolean, attribute: 'tabular-numbers' },
    cursor: { state: true },
    pending: { state: true },
    picked: { state: true },
    syncTime: { state: true },
  };

  declare fields: Partial<WarCandlestickChartFields>;
  /** Turns one raw feed record into `{time, open, high, low, close, volume}`. */
  declare adapter: ((raw: unknown) => unknown) | undefined;
  declare trades:
    { time: string | number; price: number; size?: number }[] | undefined;
  declare tradeFrame: string;
  declare adjustments: WarCandlestickChartAdjustment[] | undefined;
  declare repair: boolean;
  declare chartType: WarCandlestickChartType;
  /** `raw`, `1m`, `5m`, `15m`, `1h`, `4h`, `1d`, `week`, `month` or `quarter`. */
  declare timeframe: string;
  declare weekStart: number;
  declare fiscalStart: number;
  declare session: WarCandlestickChartSession | undefined;
  declare timeZone: string;
  declare hourCycle: 'h12' | 'h23' | '';
  /** Brick size of renko and range bars; 0 picks about 1% of the price. */
  declare brick: number;
  declare maxHistory: number;
  /** Above this many shown candles, neighbours are merged. */
  declare maxCandles: number;
  /** Fewest milliseconds between redraws caused by live updates. */
  declare maxUpdateRate: number;
  declare symbol: string;
  declare marketColors: 'western' | 'eastern' | 'accessible';
  declare upColor: string;
  declare downColor: string;
  declare brandColor: string;
  declare seriesColors: string[] | undefined;
  declare candleColor:
    | ((candle: WarCandlestickChartCandle, index: number) => string | undefined)
    | undefined;
  declare colorBy: 'direction' | 'previous' | 'pressure';
  declare directionCues: boolean;
  declare bodyWidth: number;
  declare wickWidth: number;
  declare equivolume: boolean;
  declare lastPrice: boolean;
  declare scaleType: WarCandlestickChartScale;
  declare priceAxis: 'right' | 'left';
  declare priceRange: [number, number] | undefined;
  declare margin: number;
  declare futureBars: number;
  declare volumeMode: 'pane' | 'overlay' | 'none';
  declare paneWeights: number[] | undefined;
  declare showGrid: boolean;
  declare sessionLines: boolean;
  declare watermark: string;
  declare compare: WarCandlestickChartSeries[] | undefined;
  declare indicators: WarCandlestickChartIndicator[];
  declare alerts: WarCandlestickChartAlert[] | undefined;
  declare drawings: WarCandlestickChartDrawing[];
  declare tool: WarCandlestickChartTool;
  declare magnet: boolean;
  declare toolKeys: boolean;
  declare markers: WarCandlestickChartMarker[] | undefined;
  declare orders: WarCandlestickChartOrder[] | undefined;
  declare findPatterns: boolean;
  declare visibleCount: number;
  /** Candles between the last shown one and the newest. */
  declare offset: number;
  declare zoomable: boolean;
  declare navigator: boolean;
  declare ranges: string[] | undefined;
  declare ohlcLegend: boolean;
  declare crosshair: boolean;
  /** Candles of the history that exist so far, for bar replay. */
  declare replayAt: number | null;
  declare syncGroup: string;
  /** Uses `{time}`, `{open}`, `{high}`, `{low}`, `{close}`, `{volume}`, `{change}`. */
  declare candleTemplate: string;
  declare summary: boolean;
  declare announceThreshold: number;
  declare announceInterval: number;
  /** Names of indicator types, for other languages. */
  declare names: Record<string, string> | undefined;
  declare tabularNumbers: boolean;
  /**
   * Extra names for events, by event name. `{ 'range-change': 'rangechange' }`
   * also raises `rangechange`, the style some frameworks bind to.
   */
  declare eventMap: Record<string, string> | undefined;
  /**
   * How candles are drawn. `svg` makes one element per candle (best for
   * accessibility and styling); `canvas` paints them on a canvas; `auto`
   * (default) picks `canvas` above `autoThreshold` shown candles. `gpu` is
   * accepted and uses the canvas painter: there is no WebGL painter yet.
   */
  declare renderer: 'auto' | 'svg' | 'canvas' | 'gpu';
  /** Shown candles above which `auto` uses the canvas. */
  declare autoThreshold: number;
  /**
   * Computes indicators in a Web Worker so a large history does not block the
   * page. The chart draws without them and again as each one arrives; without
   * Worker support it computes on the page as usual.
   */
  declare worker: boolean;
  /** Creates the worker; the default loads `candle-worker.js` next to this file. */
  declare workerFactory: (() => CandleWorkerLike) | undefined;
  /** Optional modules to fetch as soon as the chart is on the page. */
  declare preload: WarCandlestickChartModuleName[] | undefined;
  /**
   * When a tick changes only the newest candle or adds one, moving averages
   * and bands are updated from that candle alone. On by default.
   */
  declare incremental: boolean;
  /**
   * Server markup: the light-DOM child with `slot="static"` is shown until the
   * chart has drawn once, then removed. `hydrated` turns true at that point.
   */
  declare staticFallback: boolean;
  declare hydrated: boolean;
  /** Builds the tooltip of a candle; may return text or a Lit template. */
  declare tooltipTemplate:
    ((candle: unknown, key: string) => unknown) | undefined;
  /** Builds the text of the OHLC line; `change` is the percent move. */
  declare legendTemplate:
    | ((
        candle: {
          open: number;
          high: number;
          low: number;
          close: number;
          volume: number;
          time: string;
        },
        change: number,
      ) => string)
    | undefined;
  declare private cursor: { x: number; y: number } | null;
  declare private pending: { time: number; price: number }[];
  declare private picked: string;
  declare private syncTime: number | null;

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

  constructor() {
    super();
    this.fields = {};
    this.tradeFrame = '1m';
    this.repair = false;
    this.chartType = 'candles';
    this.timeframe = 'raw';
    this.weekStart = 1;
    this.fiscalStart = 1;
    this.timeZone = 'UTC';
    this.hourCycle = '';
    this.brick = 0;
    this.maxHistory = 0;
    this.maxCandles = 0;
    this.maxUpdateRate = 0;
    this.symbol = '';
    this.marketColors = 'western';
    this.upColor = '';
    this.downColor = '';
    this.brandColor = '';
    this.colorBy = 'direction';
    this.directionCues = false;
    this.bodyWidth = 0.7;
    this.wickWidth = 1;
    this.equivolume = false;
    this.lastPrice = true;
    this.scaleType = 'linear';
    this.priceAxis = 'right';
    this.margin = 0.08;
    this.futureBars = 0;
    this.volumeMode = 'pane';
    this.showGrid = true;
    this.sessionLines = true;
    this.watermark = '';
    this.indicators = [];
    this.drawings = [];
    this.tool = 'none';
    this.magnet = false;
    this.toolKeys = true;
    this.findPatterns = false;
    this.visibleCount = 60;
    this.offset = 0;
    this.zoomable = true;
    this.navigator = false;
    this.ohlcLegend = true;
    this.crosshair = true;
    this.replayAt = null;
    this.syncGroup = '';
    this.candleTemplate = '';
    this.summary = false;
    this.announceThreshold = 0;
    this.announceInterval = 0;
    this.tabularNumbers = false;
    this.renderer = 'auto';
    this.autoThreshold = 1500;
    this.worker = false;
    this.incremental = true;
    this.staticFallback = false;
    this.hydrated = false;
    this.cursor = null;
    this.pending = [];
    this.picked = '';
    this.syncTime = null;
    this.height = 360;
    this.legend = 'none';
    this.selectionMode = 'single';
  }

  /** The names of the events this chart raises. */
  static readonly events = candlestickEvents;

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const ok = super.emit(name, detail, options);
    const alias = this.eventMap?.[name] ?? this.eventMap?.[`war-${name}`];
    if (alias)
      this.dispatchEvent(
        new CustomEvent<T>(alias, { detail, bubbles: true, composed: true }),
      );
    return ok;
  }

  /** Reads `<script type="application/json" data-war-candles>` sent by a server. */
  private readServerData(): void {
    const script = this.querySelector<HTMLScriptElement>(
      ':scope > script[type="application/json"][data-war-candles]',
    );
    if (!script || (Array.isArray(this.data) && this.data.length)) return;
    try {
      const parsed: unknown = JSON.parse(script.textContent ?? '[]');
      if (Array.isArray(parsed)) this.data = parsed;
    } catch (error) {
      this.emit('data-error', { message: String(error) });
    }
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (!this.hydrated) this.readServerData();
    super.willUpdate(changed);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    for (const name of this.preload ?? []) void this.loadModule(name);
    this.disposables.add(() => {
      this.replayStop();
      this.cancel();
      clearTimeout(this.throttled);
      groups.get(this.syncGroup)?.delete(this);
    });
  }

  // ---- data -----------------------------------------------------------

  private get up(): string {
    return (
      this.upColor || `var(--war-candle-up, ${colorsOf[this.marketColors][0]})`
    );
  }

  private get down(): string {
    return (
      this.downColor ||
      `var(--war-candle-down, ${colorsOf[this.marketColors][1]})`
    );
  }

  private line(index: number): string {
    return (
      this.seriesColors?.[index] ??
      (index === 0 && this.brandColor ? this.brandColor : seriesColor(index))
    );
  }

  private time(t: number, long = false): string {
    const locale = this.resolvedLocale;
    const hour = this.hourCycle ? { hourCycle: this.hourCycle } : {};
    const intraday = this.series.length > 1 && this.step < 864e5;
    return new Intl.DateTimeFormat(locale, {
      timeZone: this.timeZone,
      ...(long || !intraday
        ? { year: 'numeric', month: 'short', day: 'numeric' }
        : {}),
      ...(intraday ? { hour: '2-digit', minute: '2-digit', ...hour } : {}),
    }).format(t);
  }

  private get step(): number {
    const s = this.series;
    return s.length > 1
      ? Math.min(...s.slice(1, 40).map((c, i) => c.t - s[i]!.t))
      : 864e5;
  }

  private local(t: number): { day: string; minutes: number; weekday: number } {
    const p = new Intl.DateTimeFormat('en-CA', {
      timeZone: this.timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      weekday: 'short',
    }).formatToParts(t);
    const g = (k: string) => p.find((x) => x.type === k)!.value;
    return {
      day: `${g('year')}-${g('month')}-${g('day')}`,
      minutes: Number(g('hour')) * 60 + Number(g('minute')),
      weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(
        g('weekday'),
      ),
    };
  }

  private inSession(t: number): boolean {
    const s = this.session;
    if (!s) return true;
    const l = this.local(t);
    const at = (v: string) => Number(v.slice(0, 2)) * 60 + Number(v.slice(3));
    if (s.holidays?.includes(l.day)) return false;
    if (s.weekends !== false && (l.weekday === 0 || l.weekday === 6))
      return false;
    return l.minutes >= at(s.start) && l.minutes < at(s.end);
  }

  protected override buildMarks(records: unknown[]): WarChartMark[] {
    const start = performance.now();
    this.warnings = [];
    this.indicators.forEach((i, n) => (i.id ??= `${i.type}-${n}`));
    const fields = { ...defaultFields, ...this.fields };
    let candles = this.trades
      ? fromTrades(this.trades, this.tradeFrame)
      : readCandles(
          this.adapter ? records.map(this.adapter) : records,
          fields,
          this.warnings,
        );
    candles = validate(candles, this.repair, this.warnings);
    if (this.adjustments) candles = adjust(candles, this.adjustments);
    if (this.session) candles = candles.filter((c) => this.inSession(c.t));
    candles = resample(candles, {
      frame: this.timeframe,
      weekStart: this.weekStart,
      fiscalStart: this.fiscalStart,
    });
    if (this.maxHistory && candles.length > this.maxHistory)
      candles = candles.slice(-this.maxHistory);
    this.raw = candles;
    this.series = this.shape(candles);
    this.results = new Map();
    for (const key of this.settled.keys())
      if (!this.indicators.includes(key)) this.settled.delete(key);
    const shown =
      this.replayAt === null
        ? this.series
        : this.series.slice(0, this.replayAt);
    const total = shown.length;
    const count = Math.max(2, Math.min(this.visibleCount, total || 2));
    const offset = Math.max(
      0,
      Math.min(this.offset, Math.max(0, total - count)),
    );
    const end = total - offset;
    this.start = Math.max(0, end - count);
    let view = shown.slice(this.start, end);
    const lod =
      this.maxCandles && view.length > this.maxCandles
        ? Math.ceil(view.length / this.maxCandles)
        : 1;
    if (lod !== this.lod) {
      this.lod = lod;
      this.emit('lod-change', { merge: lod });
    }
    if (lod > 1) view = merge(view, lod);
    this.window = view;
    const marks = view.map((c, i): WarChartMark => {
      const key = new Date(c.t).toISOString();
      return {
        key,
        label: this.time(c.t, true),
        value: c.c,
        color: this.colorOf(c, i),
        raw: {
          time: key,
          open: c.o,
          high: c.h,
          low: c.l,
          close: c.c,
          volume: c.v,
        },
      };
    });
    const report = this.warnings.join('\n');
    if (report && report !== this.reported)
      this.emit('data-warning', { warnings: this.getWarnings() });
    this.reported = report;
    this.watch(shown);
    this.cost = performance.now() - start;
    return marks;
  }

  private shape(c: WarCandlestickChartCandle[]): WarCandlestickChartCandle[] {
    if (this.chartType === 'candles' || !shapeTypes.has(this.chartType))
      return c;
    const shapes = this.modules.shapes;
    if (!shapes) {
      // Drawn as plain candles until the module arrives, then drawn again.
      void this.loadModule('shapes');
      return c;
    }
    const size = this.brick || Math.max(1e-6, (c.at(-1)?.c ?? 100) * 0.01);
    switch (this.chartType) {
      case 'heikin':
        return shapes.heikinAshi(c);
      case 'renko':
        return shapes.renko(c, size);
      case 'range':
        return shapes.rangeBars(c, size * 2);
      default:
        return shapes.lineBreak(c);
    }
  }

  /** The painter used for a window of `count` candles. */
  rendererUsed(count = this.window.length): 'svg' | 'canvas' {
    if (this.renderer === 'svg') return 'svg';
    if (this.renderer === 'auto')
      return count > this.autoThreshold ? 'canvas' : 'svg';
    return 'canvas';
  }

  /** Puts the candles on the canvas, creating or removing it as needed. */
  private paintCanvas(): void {
    const plot = this.renderRoot.querySelector<HTMLElement>('.plot');
    let canvas = plot?.querySelector<HTMLCanvasElement>('canvas.candles');
    if (!plot || !this.paintItems.length) {
      canvas?.remove();
      return;
    }
    const svgEl = plot.querySelector('svg');
    if (!canvas) {
      canvas = plot.ownerDocument.createElement('canvas');
      canvas.className = 'candles';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'position:absolute;top:0;pointer-events:none';
      plot.insertBefore(canvas, svgEl);
    }
    const { width, height } = this.paintSize;
    const ratio = globalThis.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.style.left = `${svgEl ? svgEl.getBoundingClientRect().left - plot.getBoundingClientRect().left : 0}px`;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.colorProbe ??= plot.ownerDocument.createElement('span');
    plot.append(this.colorProbe);
    const probe = this.colorProbe;
    const cache = new Map<string, string>();
    const resolve = (color: string) => {
      let value = cache.get(color);
      if (!value) {
        probe.style.color = color;
        value = getComputedStyle(probe).color || color;
        cache.set(color, value);
      }
      return value;
    };
    paintCandles(
      ctx,
      this.paintItems,
      { width, height, ratio },
      {
        wick: this.wickWidth,
        resolve,
        surface: resolve('var(--war-color-surface, #fff)'),
      },
    );
    probe.remove();
  }

  /** Pattern detection; the module is fetched on first use. */
  private detected(
    candles: WarCandlestickChartCandle[],
  ): { index: number; pattern: WarCandlestickChartPattern }[] {
    const module = this.modules.patterns;
    if (!module) {
      void this.loadModule('patterns');
      return [];
    }
    return module.detectPatterns(candles);
  }

  /**
   * Fetches an optional part of the chart. Resolves when it is ready; later
   * calls share the same request. Raises `war-module-loaded` once per module.
   */
  loadModule(name: WarCandlestickChartModuleName): Promise<void> {
    const known = this.pendingModules.get(name);
    if (known) return known;
    const loading = moduleLoaders[name]().then((module) => {
      (this.modules as Record<string, unknown>)[name] = module;
      this.emit('module-loaded', { name });
      this.requestUpdate();
    });
    this.pendingModules.set(name, loading);
    return loading;
  }

  /** Names of the optional modules that have arrived. */
  loadedModules(): WarCandlestickChartModuleName[] {
    return Object.keys(this.modules) as WarCandlestickChartModuleName[];
  }

  private colorOf(c: WarCandlestickChartCandle, i: number): string {
    const custom = this.candleColor?.(c, this.start + i);
    if (custom) return custom;
    const before = this.window[i - 1] ?? this.series[this.start + i - 1];
    const rising =
      this.colorBy === 'previous' && before ? c.c >= before.c : c.c >= c.o;
    return rising ? this.up : this.down;
  }

  private watch(shown: WarCandlestickChartCandle[]): void {
    const last = shown.at(-1);
    if (!last) return;
    for (const alert of this.alerts ?? []) {
      const level = alert.level;
      const value = (c: WarCandlestickChartCandle[]) => {
        if (alert.source === 'price') return c.at(-1)?.c;
        const ind = this.indicators.find((i) => i.id === alert.source);
        return ind
          ? (computeIndicator(ind, c).lines[0]?.values.at(-1) ?? undefined)
          : undefined;
      };
      const now = value(shown);
      const before = shown.length > 1 ? value(shown.slice(0, -1)) : undefined;
      if (now === undefined || now === null) continue;
      const hit =
        alert.condition === 'above'
          ? now > level
          : alert.condition === 'below'
            ? now < level
            : before !== undefined &&
              before !== null &&
              (alert.condition === 'crosses-above'
                ? before <= level && now > level
                : before >= level && now < level);
      const key = `${alert.id}@${last.t}`;
      if (hit && !this.fired.has(key)) {
        this.fired.add(key);
        if (this.hasUpdated)
          this.emit('alert', {
            id: alert.id,
            condition: alert.condition,
            level,
            value: now,
          });
      }
    }
    const change = this.announcedAt.price
      ? (Math.abs(last.c - this.announcedAt.price) / this.announcedAt.price) *
        100
      : 0;
    if (
      this.announceThreshold &&
      this.hasUpdated &&
      change >= this.announceThreshold &&
      Date.now() - this.announcedAt.time >= this.announceInterval
    ) {
      (this as unknown as { announcement: string }).announcement =
        `${this.symbol || 'Price'} ${this.formatValue(last.c)}, ${change.toFixed(1)}% since the last announcement`;
    }
    if (!this.announcedAt.price || change >= this.announceThreshold)
      this.announcedAt = { time: Date.now(), price: last.c };
  }

  /** Problems found in the data. */
  getWarnings(): string[] {
    return [...this.warnings];
  }

  getCandles(): WarCandlestickChartCandle[] {
    return this.raw.map((c) => ({ ...c }));
  }

  /** One candle by index, or the one that covers a time. */
  getCandleAt(at: number | string): WarCandlestickChartCandle | undefined {
    const c =
      typeof at === 'number'
        ? this.series[at]
        : this.series.find((x) => x.t === Date.parse(at));
    return c && { ...c };
  }

  getMetrics(): {
    candles: number;
    rendered: number;
    renders: number;
    prepareMs: number;
    indicatorsComputed: number;
    merge: number;
  } {
    return {
      candles: this.series.length,
      rendered: this.window.length,
      renders: this.renders,
      prepareMs: this.cost,
      indicatorsComputed: this.computed,
      merge: this.lod,
    };
  }

  private openChannel(): CandleWorkerLike | undefined {
    if (this.channel) return this.channel;
    try {
      this.channel =
        this.workerFactory?.() ??
        (typeof Worker === 'undefined'
          ? undefined
          : (new Worker(new URL('./candle-worker.js', import.meta.url), {
              type: 'module',
            }) as CandleWorkerLike));
    } catch {
      this.channel = undefined;
    }
    this.channel?.addEventListener('message', (event) =>
      this.jobFinished(event.data),
    );
    return this.channel;
  }

  /** Sends one indicator to the worker; false when there is no worker. */
  private startJob(
    i: WarCandlestickChartIndicator,
    key: string,
    candles: WarCandlestickChartCandle[],
  ): boolean {
    for (const job of this.jobs.values())
      if (
        job.indicator === i &&
        job.key === key &&
        sameCandles(job.candles, candles)
      )
        return true;
    const channel = this.openChannel();
    if (!channel) return false;
    const id = ++this.jobIds;
    // An older request for the same indicator is no longer wanted.
    for (const [old, job] of this.jobs)
      if (job.indicator === i) this.jobs.delete(old);
    this.jobs.set(id, { indicator: i, key, candles });
    if (this.jobs.size === 1) {
      this.jobTotal = 0;
      this.jobDone = 0;
    }
    this.jobTotal++;
    const { compute: _unused, ...plain } = i;
    channel.postMessage({
      id,
      indicator: plain,
      candles,
    } satisfies CandleWorkerRequest);
    return true;
  }

  private jobFinished(reply: CandleWorkerReply): void {
    const job = this.jobs.get(reply.id);
    if (!job) return; // cancelled or replaced
    this.jobs.delete(reply.id);
    this.jobDone++;
    if ('result' in reply) {
      this.settled.set(job.indicator, {
        key: job.key,
        candles: job.candles,
        result: reply.result,
      });
      this.stats.worker++;
      this.computed++;
      this.requestUpdate();
    } else this.emit('data-error', { message: reply.error });
    this.emit('progress', { done: this.jobDone, total: this.jobTotal });
  }

  /** Stops the work in the worker. Indicators not yet computed stay empty. */
  cancel(): void {
    const had = this.jobs.size;
    this.jobs.clear();
    this.channel?.terminate?.();
    this.channel = undefined;
    if (had)
      this.emit('progress', {
        done: this.jobDone,
        total: this.jobTotal,
        cancelled: true,
      });
  }

  /** Indicators still being computed in the worker. */
  pendingIndicators(): number {
    return this.jobs.size;
  }

  /**
   * How indicator values were produced: `full` computations over every
   * candle, `incremental` updates from the last bar, and `lastBars`, the
   * candles those updates read.
   */
  indicatorStats(): {
    full: number;
    incremental: number;
    lastBars: number;
    worker: number;
  } {
    return { ...this.stats };
  }

  getMemory(): { candles: number; indicatorValues: number } {
    let values = 0;
    for (const r of this.results.values())
      values += r.lines.reduce((s, l) => s + l.values.length, 0);
    return { candles: this.raw.length, indicatorValues: values };
  }

  /** Releases data, caches and timers. */
  dispose(): void {
    this.replayStop();
    clearTimeout(this.throttled);
    this.results.clear();
    this.settled.clear();
    this.raw = this.series = this.window = [];
    this.data = [];
  }

  private record(c: WarCandlestickChartCandle) {
    return {
      time: new Date(c.t).toISOString(),
      open: c.o,
      high: c.h,
      low: c.l,
      close: c.c,
      volume: c.v,
    };
  }

  /** Applies a trade to the newest candle, or opens a new one. */
  updateTick(price: number, volume = 0, time = Date.now()): void {
    const list = [...this.data];
    const raw = this.raw.at(-1);
    const ms = this.step;
    const bucket = Math.floor(time / ms) * ms;
    if (raw && raw.t === bucket) {
      list[list.length - 1] = this.record({
        ...raw,
        h: Math.max(raw.h, price),
        l: Math.min(raw.l, price),
        c: price,
        v: raw.v + volume,
      });
    } else
      list.push(
        this.record({
          t: bucket,
          o: price,
          h: price,
          l: price,
          c: price,
          v: volume,
        }),
      );
    this.push(list);
  }

  /** Adds older candles before the first one. */
  backfill(records: unknown[]): void {
    this.push([...records, ...this.data]);
  }

  private push(list: unknown[]): void {
    const wait = this.maxUpdateRate - (Date.now() - this.lastPush);
    if (wait > 0) {
      this.pendingData = list;
      this.throttled ??= setTimeout(() => {
        this.throttled = undefined;
        this.lastPush = Date.now();
        this.data = this.pendingData ?? this.data;
      }, wait);
      return;
    }
    this.lastPush = Date.now();
    this.data = list;
  }

  private pendingData: unknown[] | undefined;

  // ---- view -----------------------------------------------------------

  /** Shows a part of the history such as `1W`, `1M`, `3M`, `1Y` or `ALL`. */
  setRange(spec: string): void {
    const days: Record<string, number> = {
      '1D': 1,
      '1W': 7,
      '1M': 30,
      '3M': 91,
      '6M': 182,
      '1Y': 365,
    };
    const last = this.series.at(-1);
    if (!last) return;
    const from =
      spec === 'ALL' ? -Infinity : last.t - (days[spec] ?? 30) * 864e5;
    this.visibleCount = Math.max(
      2,
      this.series.filter((c) => c.t >= from).length,
    );
    this.offset = 0;
    this.emit('range-change', {
      count: this.visibleCount,
      offset: 0,
      range: spec,
    });
  }

  scrollToLatest(): void {
    this.offset = 0;
    this.emit('range-change', { count: this.visibleCount, offset: 0 });
  }

  zoomBy(factor: number): void {
    this.visibleCount = Math.max(
      5,
      Math.min(this.series.length, Math.round(this.visibleCount * factor)),
    );
    this.emit('range-change', {
      count: this.visibleCount,
      offset: this.offset,
    });
  }

  panBy(bars: number): void {
    this.offset = Math.max(
      0,
      Math.min(this.series.length - this.visibleCount, this.offset + bars),
    );
    this.emit('range-change', {
      count: this.visibleCount,
      offset: this.offset,
    });
  }

  replayStart(at = Math.floor(this.series.length / 2)): void {
    this.replayAt = at;
    this.offset = 0;
  }

  replayStep(): void {
    if (this.replayAt === null) return;
    if (this.replayAt >= this.series.length) return this.replayStop();
    this.replayAt++;
  }

  replayPlay(interval = 500): void {
    if (this.replayAt === null) this.replayStart();
    clearInterval(this.replayTimer);
    this.replayTimer = setInterval(() => {
      this.replayStep();
      if (this.replayAt === null) clearInterval(this.replayTimer);
    }, interval);
  }

  replayStop(): void {
    clearInterval(this.replayTimer);
    this.replayTimer = undefined;
    this.replayAt = null;
  }

  override getState(): WarCandlestickChartView {
    return {
      ...super.getState(),
      offset: this.offset,
      count: this.visibleCount,
    };
  }

  override setState(state: Partial<WarCandlestickChartView>): void {
    super.setState(state);
    if (state.offset !== undefined) this.offset = state.offset;
    if (state.count !== undefined) this.visibleCount = state.count;
  }

  /** Chart type, scale, indicators, drawings and view as one object. */
  getLayout() {
    return {
      chartType: this.chartType,
      scaleType: this.scaleType,
      timeframe: this.timeframe,
      volumeMode: this.volumeMode,
      indicators: this.indicators.map((i) => ({ ...i, compute: undefined })),
      drawings: this.drawings,
      paneWeights: this.paneWeights,
      visibleCount: this.visibleCount,
      offset: this.offset,
    };
  }

  setLayout(
    layout: Partial<ReturnType<WarCandlestickChart['getLayout']>>,
  ): void {
    Object.assign(this, layout);
  }

  exportTheme(): Record<string, unknown> {
    const {
      marketColors,
      upColor,
      downColor,
      brandColor,
      density,
      seriesColors,
    } = this;
    return {
      version: 1,
      marketColors,
      upColor,
      downColor,
      brandColor,
      density,
      seriesColors,
    };
  }

  importTheme(theme: Record<string, unknown>): void {
    const rest = { ...theme };
    delete rest['version'];
    Object.assign(this, rest);
  }

  // ---- indicators and drawings ----------------------------------------

  addIndicator(indicator: WarCandlestickChartIndicator): string {
    const id = indicator.id ?? `${indicator.type}-${++this.ids}`;
    this.indicators = [...this.indicators, { ...indicator, id }];
    return id;
  }

  removeIndicator(id: string): void {
    this.indicators = this.indicators.filter((i) => i.id !== id);
  }

  /** Moves an indicator pane up or down. */
  movePane(id: string, by: number): void {
    const list = [...this.indicators];
    const at = list.findIndex((i) => i.id === id);
    const to = Math.max(0, Math.min(list.length - 1, at + by));
    if (at < 0) return;
    list.splice(to, 0, list.splice(at, 1)[0]!);
    this.indicators = list;
  }

  setPaneWeights(weights: number[]): void {
    this.paneWeights = weights;
  }

  /** Visible price panes and their sizes in pixels. */
  getPanes() {
    return this.panes.map((p) => ({ ...p }));
  }

  /** Moves keyboard focus to a pane by its id. */
  focusPane(id: string): void {
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<SVGElement>(`[data-pane="${id}"]`)?.focus(),
    );
  }

  private indicator(
    i: WarCandlestickChartIndicator,
  ): WarCandlestickChartIndicatorResult {
    let result = this.results.get(i);
    if (result) return result;
    const base = i.frame
      ? resample(this.raw, {
          frame: i.frame,
          weekStart: this.weekStart,
          fiscalStart: this.fiscalStart,
        })
      : this.series;
    const key = `${i.type}|${i.period}|${i.deviations}|${i.frame}`;
    const before = this.settled.get(i);
    // The same candles as the last time (a redraw): nothing to compute.
    if (before?.key === key && sameCandles(before.candles, base)) {
      this.results.set(i, before.result);
      return before.result;
    }
    const tail =
      this.incremental && before?.key === key
        ? updateTail(i, before.candles, base, before.result)
        : null;
    if (tail) {
      result = tail;
      this.stats.incremental++;
      this.stats.lastBars += 1;
    } else if (
      this.worker &&
      !i.frame &&
      isTransferable(i) &&
      this.startJob(i, key, base)
    ) {
      // The answer arrives later; draw without this indicator for now.
      return { pane: ownPane.has(i.type) ? 'own' : 'price', lines: [] };
    } else {
      result = computeIndicator(i, base);
      this.computed++;
      this.stats.full++;
    }
    if (!i.frame && i.type !== 'custom')
      this.settled.set(i, { key, candles: base, result });
    if (i.frame) {
      // Each candle takes the value of the larger candle it belongs to.
      const at = (t: number) => {
        let k = -1;
        base.forEach((b, n) => b.t <= t && (k = n));
        return k;
      };
      const map = <T>(v: T[]) => this.series.map((c) => v[at(c.t)] ?? null);
      result = {
        ...result,
        lines: result.lines.map((l) => ({
          ...l,
          values: map<number | null>(l.values),
        })),
      };
    }
    this.results.set(i, result);
    return result;
  }

  getIndicator(id: string): WarCandlestickChartIndicatorResult | undefined {
    const i = this.indicators.find((x) => x.id === id);
    return i && this.indicator(i);
  }

  /** Index of a time among the candles; fractions lie between two. */
  private indexOf(t: number): number {
    const s = this.series;
    if (!s.length) return 0;
    if (t >= s.at(-1)!.t) return s.length - 1 + (t - s.at(-1)!.t) / this.step;
    if (t <= s[0]!.t) return (t - s[0]!.t) / this.step;
    let lo = 0;
    let hi = s.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (s[mid]!.t <= t) lo = mid;
      else hi = mid;
    }
    return lo + (t - s[lo]!.t) / (s[hi]!.t - s[lo]!.t || 1);
  }

  private timeAt(index: number): number {
    const s = this.series;
    const i = Math.round(index);
    if (i >= 0 && i < s.length) return s[i]!.t;
    return i < 0
      ? s[0]!.t + i * this.step
      : s.at(-1)!.t + (i - s.length + 1) * this.step;
  }

  /** Adds a point of the drawing that the current tool needs. */
  placePoint(time: number, price: number): void {
    if (this.tool === 'none') return;
    let p = price;
    const near = this.series[Math.round(this.indexOf(time))];
    if (this.magnet && near) {
      const spots = [near.o, near.h, near.l, near.c];
      p = spots.reduce((a, b) =>
        Math.abs(b - price) < Math.abs(a - price) ? b : a,
      );
    }
    const points = [...this.pending, { time, price: p }];
    if (points.length < need[this.tool]!) {
      this.pending = points;
      return;
    }
    const drawing: WarCandlestickChartDrawing = {
      id: `d${++this.ids}`,
      type: this.tool,
      points,
      ...(this.tool === 'note' ? { text: 'Note' } : {}),
    };
    this.pending = [];
    this.drawings = [...this.drawings, drawing];
    this.emit('drawing-add', drawing);
  }

  updateDrawing(id: string, patch: Partial<WarCandlestickChartDrawing>): void {
    this.drawings = this.drawings.map((d) =>
      d.id === id && (!d.locked || 'locked' in patch) ? { ...d, ...patch } : d,
    );
    this.emit('drawing-change', { id, ...patch });
  }

  removeDrawing(id: string): void {
    if (this.drawings.find((d) => d.id === id)?.locked) return;
    this.drawings = this.drawings.filter((d) => d.id !== id);
    if (this.picked === id) this.picked = '';
    this.emit('drawing-change', { id, removed: true });
  }

  getDrawings(): WarCandlestickChartDrawing[] {
    return this.drawings.map((d) => ({ ...d, points: [...d.points] }));
  }

  /** Candle patterns found in the shown candles. */
  getPatterns(): { time: string; pattern: WarCandlestickChartPattern }[] {
    return this.detected(this.window).map((p) => ({
      time: new Date(this.window[p.index]!.t).toISOString(),
      pattern: p.pattern,
    }));
  }

  /** Rising pitch for higher closes of the shown candles. */
  sonify(): number[] {
    const closes = this.window.map((c) => c.c);
    const low = Math.min(...closes);
    const high = Math.max(...closes);
    const tones = closes.map((c) =>
      Math.round(220 + ((c - low) / (high - low || 1)) * 660),
    );
    const Audio = globalThis.AudioContext;
    if (Audio) {
      const audio = new Audio();
      tones.forEach((tone, i) => {
        const osc = audio.createOscillator();
        osc.frequency.value = tone;
        osc.connect(audio.destination);
        osc.start(audio.currentTime + i * 0.08);
        osc.stop(audio.currentTime + i * 0.08 + 0.06);
      });
      setTimeout(() => void audio.close(), tones.length * 80 + 300);
    }
    return tones;
  }

  // ---- text -----------------------------------------------------------

  protected override describe(mark: WarChartMark): string {
    const r = mark.raw as Record<string, number | string>;
    const open = Number(r['open']);
    const close = Number(r['close']);
    const change = open ? ((close - open) / open) * 100 : 0;
    const values: Record<string, string> = {
      time: mark.label,
      open: this.formatValue(open),
      high: this.formatValue(Number(r['high'])),
      low: this.formatValue(Number(r['low'])),
      close: this.formatValue(close),
      volume: this.formatValue(Number(r['volume'])),
      change: `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`,
    };
    if (this.candleTemplate)
      return this.candleTemplate.replace(
        /\{(\w+)\}/g,
        (a, k: string) => values[k] ?? a,
      );
    return `${values['time']}: open ${values['open']}, high ${values['high']}, low ${values['low']}, close ${values['close']}, ${close >= open ? 'rising' : 'falling'} ${values['change']}, volume ${values['volume']}`;
  }

  describeCandle(key: string): string {
    const mark = this.marks.find((m) => m.key === key);
    return mark ? this.describe(mark) : '';
  }

  protected override tooltipContent(mark: WarChartMark): unknown {
    if (this.tooltipTemplate) return this.tooltipTemplate(mark.raw, mark.key);
    return this.tooltipFormat ? this.tooltipFormat(mark) : this.describe(mark);
  }

  override getTableData(): WarChartTableData {
    return {
      header: ['Time', 'Open', 'High', 'Low', 'Close', 'Volume'],
      rows: this.marks.map((m) => {
        const r = m.raw as Record<string, number>;
        return {
          key: m.key,
          datum: m.raw,
          category: m.label,
          values: [
            r['open']!,
            r['high']!,
            r['low']!,
            r['close']!,
            r['volume']!,
          ],
        };
      }),
    };
  }

  getSummary(): string {
    const w = this.window;
    if (!w.length) return '';
    const first = w[0]!;
    const last = w.at(-1)!;
    const change = ((last.c - first.o) / first.o) * 100;
    return `${this.symbol || 'Price'} from ${this.time(first.t, true)} to ${this.time(last.t, true)}: ${this.formatValue(first.o)} to ${this.formatValue(last.c)}, ${change >= 0 ? 'up' : 'down'} ${Math.abs(change).toFixed(1)}%. High ${this.formatValue(Math.max(...w.map((c) => c.h)))}, low ${this.formatValue(Math.min(...w.map((c) => c.l)))}.`;
  }

  indicatorName(type: string): string {
    return this.names?.[type] ?? type.toUpperCase();
  }

  // ---- events ---------------------------------------------------------

  protected override activate(mark: WarChartMark, extend = false): void {
    if (this.tool !== 'none') {
      const r = mark.raw as Record<string, number>;
      this.placePoint(Date.parse(mark.key), this.cursorPrice() ?? r['close']!);
      return;
    }
    super.activate(mark, extend);
  }

  private cursorPrice(): number | undefined {
    const pane = this.panes[0];
    if (!this.cursor || !pane || !this.priceOf) return undefined;
    return this.priceOf(this.cursor.y);
  }

  private priceOf: ((y: number) => number) | undefined;

  private local2(event: MouseEvent): { x: number; y: number } {
    const box = (event.currentTarget as Element)
      .closest('svg')!
      .getBoundingClientRect();
    return { x: event.clientX - box.x, y: event.clientY - box.y };
  }

  private moved(event: PointerEvent): void {
    const p = this.local2(event);
    if (this.crosshair) this.cursor = p;
    if (this.pointers.has(event.pointerId)) {
      const before = [...this.pointers.values()];
      this.pointers.set(event.pointerId, p.x);
      if (this.pointers.size === 2 && this.zoomable) {
        const now = [...this.pointers.values()];
        const ratio =
          Math.abs(before[0]! - before[1]!) /
          (Math.abs(now[0]! - now[1]!) || 1);
        if (Number.isFinite(ratio) && ratio !== 1) this.zoomBy(ratio);
      } else if (this.dragFrom && this.tool === 'none') {
        this.panBy(
          Math.round((p.x - this.dragFrom.x) / this.geometry.slot) -
            (this.offset - this.dragFrom.offset) * -1 -
            0,
        );
      }
    }
    if (this.syncGroup && this.window.length) {
      const i = Math.round((p.x - this.geometry.x0) / this.geometry.slot - 0.5);
      const c = this.window[Math.max(0, Math.min(this.window.length - 1, i))];
      for (const other of groups.get(this.syncGroup) ?? [])
        if (other !== this) other.syncTime = c?.t ?? null;
    }
  }

  private wheel(event: WheelEvent): void {
    if (!this.zoomable) return;
    event.preventDefault();
    if (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY))
      this.panBy(Math.sign(event.deltaX || event.deltaY) * -3);
    else this.zoomBy(event.deltaY > 0 ? 1.15 : 1 / 1.15);
  }

  private keys(event: KeyboardEvent): void {
    const key = (event.target as SVGElement).closest<SVGElement>('.mark')
      ?.dataset['key'];
    const candle = key
      ? this.window.find((c) => new Date(c.t).toISOString() === key)
      : undefined;
    if (this.tool !== 'none' && this.toolKeys && candle) {
      const price = {
        Enter: candle.c,
        o: candle.o,
        h: candle.h,
        l: candle.l,
        c: candle.c,
      }[event.key as 'Enter'];
      if (price !== undefined) {
        event.preventDefault();
        event.stopPropagation();
        return this.placePoint(candle.t, price);
      }
    }
    if (event.key === '+' || event.key === '=') this.zoomBy(1 / 1.25);
    else if (event.key === '-') this.zoomBy(1.25);
    else if (event.key === 'PageUp') this.panBy(10);
    else if (event.key === 'PageDown') this.panBy(-10);
    else if (event.key === 'l' && this.tool === 'none') this.scrollToLatest();
    else if (
      (event.key === 'Delete' || event.key === 'Backspace') &&
      this.picked
    )
      this.removeDrawing(this.picked);
    else return;
    event.preventDefault();
    event.stopPropagation();
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.renders++;
    this.paintCanvas();
    if (!this.hydrated && this.series.length) {
      this.hydrated = true;
      if (this.staticFallback)
        this.querySelectorAll(':scope > [slot="static"]').forEach((n) =>
          n.remove(),
        );
    }
    if (changed.has('syncGroup')) {
      const old = changed.get('syncGroup') as string | undefined;
      if (old) groups.get(old)?.delete(this);
      if (this.syncGroup)
        groups.set(
          this.syncGroup,
          (groups.get(this.syncGroup) ?? new Set()).add(this),
        );
    }
    if (
      this.syncGroup &&
      (changed.has('offset') || changed.has('visibleCount')) &&
      changed.get('offset') !== undefined
    )
      for (const other of groups.get(this.syncGroup) ?? [])
        if (
          other !== this &&
          (other.offset !== this.offset ||
            other.visibleCount !== this.visibleCount)
        ) {
          other.offset = this.offset;
          other.visibleCount = this.visibleCount;
        }
  }

  // ---- drawing --------------------------------------------------------

  protected override draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult {
    const w = this.window;
    const out: SVGTemplateResult[] = [];
    const left = this.priceAxis === 'left';
    const axisW = 58;
    const navH = this.navigator ? 40 : 0;
    const timeH = 20;
    const x0 = left ? axisW : 4;
    const width = box.width - axisW - 4;
    const slots = w.length + this.futureBars;
    const slot = width / Math.max(1, slots);
    this.geometry = { x0, slot, width, top: 0, height: box.height };
    // Candle x positions; equivolume widths follow volume.
    const totalVolume = w.reduce((s, c) => s + c.v, 0) || 1;
    let run = 0;
    const xs = w.map((c, i) => {
      if (this.equivolume) {
        const wd = Math.max(
          2,
          (c.v / totalVolume) * width * (w.length / slots),
        );
        const x = x0 + run;
        run += wd;
        return { x, w: wd };
      }
      return { x: x0 + i * slot, w: slot };
    });
    const xAt = (i: number) =>
      this.equivolume && xs[Math.round(i - this.start)]
        ? xs[Math.round(i - this.start)]!.x
        : x0 + (i - this.start) * slot;

    // Panes.
    const own = this.indicators.filter((i) => this.indicator(i).pane === 'own');
    const ids = [
      'price',
      ...(this.volumeMode === 'pane' ? ['volume'] : []),
      ...own.map((i) => i.id ?? ''),
    ];
    const weights = ids.map((_, i) => this.paneWeights?.[i] ?? (i ? 1 : 3));
    const avail = box.height - timeH - navH - 4;
    const total = weights.reduce((a, b) => a + b, 0);
    let y = 2;
    this.panes = ids.map((id, i) => {
      const height = (weights[i]! / total) * avail;
      const pane = { id, top: y, height: height - 4 };
      y += height;
      return pane;
    });
    const main = this.panes[0]!;
    const paneLabel = (id: string) => {
      if (id === 'price') return `${this.symbol || 'Price'} pane`;
      if (id === 'volume') return 'Volume pane';
      const ind = own.find((i) => i.id === id)!;
      return `${ind.label ?? this.indicatorName(ind.type)} pane`;
    };

    // Price scale of the main pane.
    const visibleIndicators = this.indicators
      .map((i) => this.indicator(i))
      .filter((r) => r.pane === 'price');
    const slice = (v: (number | null)[]) =>
      v.slice(this.start, this.start + w.length);
    const extras = visibleIndicators.flatMap((r) =>
      [
        ...r.lines.map((l) => slice(l.values)),
        ...(r.cloud ? [slice(r.cloud.a), slice(r.cloud.b)] : []),
      ]
        .flat()
        .filter((v): v is number => v !== null),
    );
    const ref = w[0]?.c ?? 1;
    const f = (p: number) =>
      this.scaleType === 'log'
        ? Math.log(Math.max(p, 1e-9))
        : this.scaleType === 'percent'
          ? (p / ref - 1) * 100
          : this.scaleType === 'indexed'
            ? (p / ref) * 100
            : p;
    const inv = (v: number) =>
      this.scaleType === 'log'
        ? Math.exp(v)
        : this.scaleType === 'percent'
          ? ref * (1 + v / 100)
          : this.scaleType === 'indexed'
            ? (v / 100) * ref
            : v;
    const compared = (this.compare ?? []).map((s) => {
      const cs = readCandles(s.data, { ...defaultFields, ...this.fields }, []);
      const first = cs.find((c) => c.t >= (w[0]?.t ?? 0)) ?? cs[0];
      return {
        name: s.name,
        values: w.map((c) => {
          const hit = [...cs].reverse().find((x) => x.t <= c.t);
          return hit && first ? (hit.c / first.c) * ref : null;
        }),
      };
    });
    const prices = [
      ...w.flatMap((c) => [c.h, c.l]),
      ...extras,
      ...compared.flatMap((c) =>
        c.values.filter((v): v is number => v !== null),
      ),
    ];
    let lo = this.priceRange ? f(this.priceRange[0]) : f(Math.min(...prices));
    let hi = this.priceRange ? f(this.priceRange[1]) : f(Math.max(...prices));
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) [lo, hi] = [0, 1];
    const room = (hi - lo || 1) * (this.priceRange ? 0 : this.margin);
    lo -= room;
    hi += room;
    const py = (p: number) =>
      main.top + (1 - (f(p) - lo) / (hi - lo || 1)) * main.height;
    this.priceOf = (yy) =>
      inv(lo + (1 - (yy - main.top) / main.height) * (hi - lo));
    const axisX = left ? axisW - 4 : box.width - axisW + 2;
    const anchor = left ? 'end' : 'start';
    const fmt = (v: number) =>
      this.scaleType === 'percent'
        ? `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`
        : this.scaleType === 'indexed'
          ? v.toFixed(0)
          : this.formatValue(Math.round(inv(v) * 100) / 100);
    const num = this.tabularNumbers ? 'font-variant-numeric:tabular-nums' : '';

    // Panes frame, grid and price axis.
    for (const pane of this.panes) {
      out.push(
        svg`<g part="pane" data-pane=${pane.id} role="group" tabindex="-1" aria-label=${paneLabel(pane.id)}>
          <rect x=${x0} y=${pane.top} width=${width} height=${pane.height} style="fill:none;stroke:var(--war-color-border)"></rect></g>`,
      );
    }
    for (let t = 0; t <= 4; t++) {
      const v = lo + ((hi - lo) * t) / 4;
      const yy = main.top + (1 - t / 4) * main.height;
      if (this.showGrid)
        out.push(
          svg`<path d="M${x0} ${yy}H${x0 + width}" style="stroke:var(--war-color-border);stroke-dasharray:2 4"></path>`,
        );
      out.push(
        svg`<text part="axis" x=${axisX} y=${yy} text-anchor=${anchor} dominant-baseline="central" style=${num}>${fmt(v)}</text>`,
      );
    }
    if (this.watermark || this.symbol)
      out.push(
        svg`<text aria-hidden="true" x=${x0 + width / 2} y=${main.top + main.height / 2} text-anchor="middle" dominant-baseline="central" style="font-size:3em;font-weight:700;opacity:0.08">${this.watermark || this.symbol}</text>`,
      );

    // Time axis, with date labels where the day changes.
    const every = Math.max(1, Math.ceil(70 / Math.max(slot, 1)));
    let prevDay = '';
    let lastMonth = -1;
    w.forEach((c, i) => {
      const l = this.local(c.t);
      const newDay = l.day !== prevDay;
      const monthly = this.step >= 864e5;
      const month = Number(l.day.slice(5, 7));
      if (this.sessionLines && newDay && i && !monthly)
        out.push(
          svg`<path part="session-line" aria-hidden="true" d="M${xs[i]!.x} ${main.top}V${this.panes.at(-1)!.top + this.panes.at(-1)!.height}" style="stroke:var(--war-color-border)"></path>`,
        );
      if (i % every === 0 || (!monthly && newDay)) {
        const label = monthly
          ? month !== lastMonth
            ? new Intl.DateTimeFormat(this.resolvedLocale, {
                timeZone: this.timeZone,
                month: 'short',
                day: 'numeric',
              }).format(c.t)
            : new Intl.DateTimeFormat(this.resolvedLocale, {
                timeZone: this.timeZone,
                day: 'numeric',
              }).format(c.t)
          : newDay
            ? new Intl.DateTimeFormat(this.resolvedLocale, {
                timeZone: this.timeZone,
                month: 'short',
                day: 'numeric',
              }).format(c.t)
            : this.time(c.t);
        out.push(
          svg`<text part="axis" x=${xs[i]!.x + xs[i]!.w / 2} y=${box.height - navH - 8} text-anchor="middle" style=${num}>${label}</text>`,
        );
      }
      prevDay = l.day;
      lastMonth = month;
    });

    // Volume.
    const vol = this.panes.find((p) => p.id === 'volume');
    const vmax = Math.max(...w.map((c) => c.v), 1);
    if (this.volumeMode !== 'none') {
      const area = vol ?? {
        top: main.top + main.height * 0.8,
        height: main.height * 0.2,
      };
      w.forEach((c, i) => {
        const h = (c.v / vmax) * area.height;
        out.push(
          svg`<rect part="volume" aria-hidden="true" x=${xs[i]!.x + 1} y=${area.top + area.height - h} width=${Math.max(1, xs[i]!.w - 2)} height=${h} style="fill:${marks[i]!.color};opacity:${vol ? 0.8 : 0.3}"></rect>`,
        );
      });
      if (vol)
        out.push(
          svg`<text part="axis" x=${axisX} y=${vol.top + 8} text-anchor=${anchor}>${this.formatValue(vmax)}</text>`,
        );
    }

    // Price pane indicators.
    this.indicators.forEach((ind, n) => {
      const r = this.indicator(ind);
      if (r.pane !== 'price') return;
      if (r.cloud) {
        const a = slice(r.cloud.a);
        const b = slice(r.cloud.b);
        const idx = a.flatMap((v, i) =>
          v !== null && b[i] !== null ? [i] : [],
        );
        if (idx.length > 1)
          out.push(
            svg`<path aria-hidden="true" d="M${idx.map((i) => `${xs[i]!.x + xs[i]!.w / 2} ${py(a[i]!)}`).join('L')}L${[
              ...idx,
            ]
              .reverse()
              .map((i) => `${xs[i]!.x + xs[i]!.w / 2} ${py(b[i]!)}`)
              .join(
                'L',
              )}Z" style="fill:${this.line(n)};opacity:0.12;stroke:none"></path>`,
          );
      }
      r.lines.forEach((l, k) => {
        const v = slice(l.values);
        const pts = v.flatMap((p, i) =>
          p === null ? [] : [`${xs[i]!.x + xs[i]!.w / 2} ${py(p)}`],
        );
        if (pts.length > 1)
          out.push(
            svg`<path part="indicator" data-indicator=${ind.id ?? ''} d="M${pts.join('L')}" style="fill:none;stroke:${ind.color ?? this.line(l.color ?? n + k)};stroke-width:1.5"><title>${l.name}</title></path>`,
          );
      });
      if (r.profile) {
        const m = Math.max(...r.profile.map((p) => p.volume), 1);
        const step = (hi - lo) / r.profile.length || 1;
        r.profile.forEach((p) => {
          const yy = py(p.price);
          out.push(
            svg`<rect part="profile" aria-hidden="true" x=${left ? x0 : x0 + width - (p.volume / m) * width * 0.25} y=${yy - 3} width=${(p.volume / m) * width * 0.25} height=${Math.max(2, (main.height / r.profile!.length) * 0.8 + step * 0)} style="fill:var(--war-color-secondary);opacity:0.4"></rect>`,
          );
        });
      }
    });
    compared.forEach((c, k) => {
      const pts = c.values.flatMap((p, i) =>
        p === null ? [] : [`${xs[i]!.x + xs[i]!.w / 2} ${py(p)}`],
      );
      if (pts.length > 1)
        out.push(
          svg`<path part="compare" d="M${pts.join('L')}" style="fill:none;stroke:${this.line(k + 3)};stroke-dasharray:5 3;stroke-width:1.5"><title>${c.name}</title></path>`,
        );
    });

    // Own-pane indicators.
    own.forEach((ind, n) => {
      const pane = this.panes.find((p) => p.id === ind.id)!;
      const r = this.indicator(ind);
      const all = r.lines
        .flatMap((l) => slice(l.values))
        .filter((v): v is number => v !== null);
      const [a, b] = r.range ?? [Math.min(...all, 0), Math.max(...all, 1)];
      const yy = (v: number) =>
        pane.top + (1 - (v - a) / (b - a || 1)) * pane.height;
      for (const g of r.guides ?? [])
        out.push(
          svg`<path aria-hidden="true" d="M${x0} ${yy(g)}H${x0 + width}" style="stroke:var(--war-color-border);stroke-dasharray:3 3"></path>`,
        );
      r.lines.forEach((l, k) => {
        const v = slice(l.values);
        if (l.style === 'bars')
          v.forEach((p, i) => {
            if (p === null) return;
            out.push(
              svg`<rect aria-hidden="true" x=${xs[i]!.x + 1} y=${Math.min(yy(0), yy(p))} width=${Math.max(1, xs[i]!.w - 2)} height=${Math.abs(yy(p) - yy(0))} style="fill:${p >= 0 ? this.up : this.down};opacity:0.7"></rect>`,
            );
          });
        else {
          const pts = v.flatMap((p, i) =>
            p === null ? [] : [`${xs[i]!.x + xs[i]!.w / 2} ${yy(p)}`],
          );
          if (pts.length > 1)
            out.push(
              svg`<path part="indicator" d="M${pts.join('L')}" style="fill:none;stroke:${ind.color ?? this.line(l.color ?? n + k)};stroke-width:1.5"><title>${l.name}</title></path>`,
            );
        }
      });
      out.push(
        svg`<text part="axis" x=${x0 + 4} y=${pane.top + 10} style="font-weight:600">${ind.label ?? `${this.indicatorName(ind.type)}${ind.period ? ` ${ind.period}` : ''}`}</text>
          <text part="axis" x=${axisX} y=${pane.top + 8} text-anchor=${anchor}>${this.formatValue(Math.round(b))}</text>
          <text part="axis" x=${axisX} y=${pane.top + pane.height - 2} text-anchor=${anchor}>${this.formatValue(Math.round(a))}</text>`,
      );
    });

    // Candles.
    const type = this.chartType;
    const line = type === 'line' || type === 'area' || type === 'baseline';
    if (line) {
      const pts = w.map((c, i) => `${xs[i]!.x + xs[i]!.w / 2} ${py(c.c)}`);
      const first = py(w[0]?.c ?? 0);
      if (type === 'area')
        out.push(
          svg`<path aria-hidden="true" d="M${pts.join('L')}V${main.top + main.height}H${xs[0]?.x ?? 0}Z" style="fill:${this.line(0)};opacity:0.18"></path>`,
        );
      if (type === 'baseline') {
        const clip = `${this.uid}-base`;
        out.push(
          svg`<clipPath id="${clip}-up"><rect x=${x0} y=${main.top} width=${width} height=${Math.max(0, first - main.top)}></rect></clipPath>
            <clipPath id="${clip}-down"><rect x=${x0} y=${first} width=${width} height=${Math.max(0, main.top + main.height - first)}></rect></clipPath>
            <path d="M${pts.join('L')}" clip-path="url(#${clip}-up)" style="fill:none;stroke:${this.up};stroke-width:2"></path>
            <path d="M${pts.join('L')}" clip-path="url(#${clip}-down)" style="fill:none;stroke:${this.down};stroke-width:2"></path>
            <path aria-hidden="true" d="M${x0} ${first}H${x0 + width}" style="stroke:var(--war-color-on-surface);stroke-dasharray:4 3"></path>`,
        );
      } else
        out.push(
          svg`<path part="line" d="M${pts.join('L')}" style="fill:none;stroke:${this.line(0)};stroke-width:2"></path>`,
        );
    }
    const avg = w.reduce((s, c) => s + c.v, 0) / (w.length || 1);
    const canvas = this.rendererUsed(w.length) === 'canvas';
    this.paintItems = [];
    this.paintSize = { width: box.width, height: box.height };
    const patterns = this.findPatterns ? this.detected(w) : [];
    marks.forEach((mark, i) => {
      const c = w[i]!;
      const { x, w: sw } = xs[i]!;
      const cx = x + sw / 2;
      const bw = Math.max(1, sw * this.bodyWidth);
      const color = mark.color;
      const rising = c.c >= c.o;
      const pressure =
        this.colorBy === 'pressure'
          ? 0.35 + 0.65 * Math.min(1, c.v / (avg * 1.5 || 1))
          : 1;
      const top = py(Math.max(c.o, c.c));
      const bottom = py(Math.min(c.o, c.c));
      const hollow = type === 'hollow' && rising;
      let shape: SVGTemplateResult;
      if (canvas && !line) {
        // Painted on the canvas; the element left here takes the pointer and
        // keeps the candle reachable for keyboards and screen readers.
        this.paintItems.push({
          cx,
          high: py(c.h),
          low: py(c.l),
          top,
          bottom,
          body: bw,
          slot: sw,
          color,
          hollow,
          alpha: pressure,
          kind: type === 'ohlc' || type === 'hlc' ? type : 'candle',
          open: py(c.o),
          close: py(c.c),
        });
        shape = svg`<rect class="shape" x=${cx - Math.max(1, sw / 2)} y=${py(c.h)} width=${Math.max(1, sw)} height=${Math.max(1, py(c.l) - py(c.h))} style="fill:transparent"></rect>`;
      } else if (line)
        shape = svg`<circle class="shape" cx=${cx} cy=${py(c.c)} r=${Math.min(4, Math.max(1.5, sw / 3))} style="fill:${color}"></circle>`;
      else if (type === 'ohlc' || type === 'hlc')
        shape = svg`<path class="shape" d="M${cx} ${py(c.h)}V${py(c.l)}${type === 'ohlc' ? `M${cx - sw * 0.35} ${py(c.o)}H${cx}` : ''}M${cx} ${py(c.c)}H${cx + sw * 0.35}" style="stroke:${color};stroke-width:${Math.max(1, this.wickWidth)};fill:none"></path>`;
      else {
        const wick =
          type === 'renko' || type === 'linebreak'
            ? ''
            : `M${cx} ${py(c.h)}V${py(c.l)}`;
        shape = svg`<path d=${wick} style="stroke:${color};stroke-width:${this.wickWidth};fill:none"></path>
          <rect class="shape" x=${cx - bw / 2} y=${top} width=${bw} height=${Math.max(1, bottom - top)} style="fill:${hollow ? 'var(--war-color-surface)' : color};stroke:${color};opacity:${pressure}"></rect>`;
      }
      const cue =
        this.directionCues && !line
          ? svg`<text aria-hidden="true" x=${cx} y=${rising ? py(c.h) - 3 : py(c.l) + 10} text-anchor="middle" style="font-size:0.7em;fill:${color}">${rising ? '▲' : '▼'}</text>`
          : '';
      const found = patterns.find((p) => p.index === i);
      const flag = found
        ? svg`<text part="pattern" aria-hidden="true" x=${cx} y=${py(c.l) + 22} text-anchor="middle" style="font-size:0.7em">${found.pattern}</text>`
        : '';
      out.push(this.mark(mark, i, svg`${shape}${cue}${flag}`));
    });

    // Last price, orders, markers, alerts.
    const last = this.series.at(-1);
    if (this.lastPrice && last && w.includes(last))
      out.push(
        svg`<g part="last-price" aria-hidden="true"><path d="M${x0} ${py(last.c)}H${x0 + width}" style="stroke:${last.c >= last.o ? this.up : this.down};stroke-dasharray:4 3"></path>
          <rect x=${axisX - 2} y=${py(last.c) - 8} width=${axisW - 4} height="16" style="fill:${last.c >= last.o ? this.up : this.down}"></rect>
          <text x=${axisX} y=${py(last.c)} dominant-baseline="central" text-anchor=${anchor} style="fill:var(--war-color-surface);${num}">${this.formatValue(last.c)}</text></g>`,
      );
    for (const o of this.orders ?? [])
      out.push(
        svg`<g part="order"><path d="M${x0} ${py(o.price)}H${x0 + width}" style="stroke:${o.side === 'buy' ? this.up : this.down};stroke-width:1.5"></path>
          <text x=${x0 + 4} y=${py(o.price) - 4} style="fill:${o.side === 'buy' ? this.up : this.down}">${o.label ?? o.side} ${this.formatValue(o.price)}</text></g>`,
      );
    for (const a of this.alerts ?? [])
      if (a.source === 'price')
        out.push(
          svg`<path part="alert" aria-hidden="true" d="M${x0} ${py(a.level)}H${x0 + width}" style="stroke:var(--war-color-warning);stroke-dasharray:1 4;stroke-width:2"><title>Alert ${a.id}</title></path>`,
        );
    for (const m of this.markers ?? []) {
      const t = typeof m.time === 'number' ? m.time : Date.parse(m.time);
      const i = Math.round(this.indexOf(t)) - this.start;
      const c = w[i];
      if (!c) continue;
      const above = m.position !== 'below';
      out.push(
        svg`<g part="marker"><text x=${xs[i]!.x + xs[i]!.w / 2} y=${above ? py(c.h) - 12 : py(c.l) + 22} text-anchor="middle" style="font-size:0.75em;font-weight:600">${above ? '▼' : '▲'} ${m.text}</text></g>`,
      );
    }

    // Drawings.
    const drawn: SVGTemplateResult[] = [];
    for (const d of this.drawings) {
      if (d.hidden) continue;
      const pts = d.points.map((p) => ({
        x: xAt(this.indexOf(p.time)) + slot / 2,
        y: py(p.price),
        price: p.price,
        time: p.time,
      }));
      const a = pts[0]!;
      const b = pts[1];
      const picked = this.picked === d.id;
      const stroke = `stroke:${picked ? 'var(--war-color-primary)' : 'var(--war-color-on-surface)'};stroke-width:${picked ? 3 : 1.5};fill:none`;
      let body: SVGTemplateResult | undefined;
      if (d.type === 'hline')
        body = svg`<path d="M${x0} ${a.y}H${x0 + width}" style=${stroke}></path><text x=${x0 + 4} y=${a.y - 3}>${this.formatValue(a.price)}</text>`;
      else if (d.type === 'vline')
        body = svg`<path d="M${a.x} ${main.top}V${main.top + main.height}" style=${stroke}></path>`;
      else if (d.type === 'note')
        body = svg`<circle cx=${a.x} cy=${a.y} r="4" style="fill:var(--war-color-warning);stroke:var(--war-color-on-surface)"></circle><text x=${a.x + 8} y=${a.y - 6}>${d.text ?? ''}</text>`;
      else if (b && d.type === 'trend')
        body = svg`<path d="M${a.x} ${a.y}L${b.x} ${b.y}" style=${stroke}></path>`;
      else if (b && d.type === 'zone')
        body = svg`<rect x=${Math.min(a.x, b.x)} y=${Math.min(a.y, b.y)} width=${Math.abs(b.x - a.x)} height=${Math.abs(b.y - a.y)} style="fill:var(--war-color-info);opacity:0.2;stroke:var(--war-color-info)"></rect>`;
      else if (b && d.type === 'fib')
        body = svg`${[0, 0.236, 0.382, 0.5, 0.618, 0.786, 1].map((lv) => {
          const price = a.price + (b.price - a.price) * lv;
          return svg`<path d="M${Math.min(a.x, b.x)} ${py(price)}H${x0 + width}" style="stroke:var(--war-color-secondary);stroke-dasharray:3 3"></path>
            <text x=${x0 + width - 4} y=${py(price) - 2} text-anchor="end">${lv} · ${this.formatValue(Math.round(price * 100) / 100)}</text>`;
        })}`;
      else if (b && d.type === 'measure') {
        const diff = b.price - a.price;
        const bars = Math.round(this.indexOf(b.time) - this.indexOf(a.time));
        body = svg`<path d="M${a.x} ${a.y}L${b.x} ${b.y}" style=${stroke}></path>
          <text part="measure" x=${(a.x + b.x) / 2} y=${(a.y + b.y) / 2 - 6} text-anchor="middle" style="font-weight:600">${diff >= 0 ? '+' : ''}${this.formatValue(Math.round(diff * 100) / 100)} (${((diff / a.price) * 100).toFixed(2)}%) · ${bars} bars</text>`;
      }
      if (body)
        drawn.push(
          svg`<g part="drawing" data-drawing=${d.id} data-type=${d.type} style="cursor:pointer" @click=${(
            e: Event,
          ) => {
            if (this.tool !== 'none') return;
            e.stopPropagation();
            this.picked = this.picked === d.id ? '' : d.id;
          }}>${body}</g>`,
        );
    }
    out.push(
      svg`<clipPath id="${this.uid}-plot"><rect x=${x0} y=${main.top} width=${Math.max(0, width)} height=${Math.max(0, main.height)}></rect></clipPath><g clip-path="url(#${this.uid}-plot)">${drawn}</g>`,
    );
    for (const [i, p] of this.pending.entries())
      out.push(
        svg`<circle aria-hidden="true" cx=${xAt(this.indexOf(p.time)) + slot / 2} cy=${py(p.price)} r="4" style="fill:var(--war-color-primary)" data-pending=${i}></circle>`,
      );

    // Crosshair, labels and OHLC legend.
    const hover = this.cursor ?? undefined;
    const sync =
      this.syncTime === null
        ? undefined
        : w.findIndex((c) => c.t >= this.syncTime!);
    if ((this.crosshair && hover) || (sync !== undefined && sync >= 0)) {
      const sx =
        hover && this.crosshair ? hover.x : xs[sync!]!.x + xs[sync!]!.w / 2;
      const i = Math.max(
        0,
        Math.min(
          w.length - 1,
          xs.findIndex((p) => sx < p.x + p.w) === -1
            ? w.length - 1
            : xs.findIndex((p) => sx < p.x + p.w),
        ),
      );
      out.push(
        svg`<g part="crosshair" aria-hidden="true" style="pointer-events:none">
          <path d="M${sx} ${main.top}V${this.panes.at(-1)!.top + this.panes.at(-1)!.height}" style="stroke:var(--war-color-on-surface);stroke-dasharray:3 3"></path>
          ${
            hover && this.crosshair
              ? svg`<path d="M${x0} ${hover.y}H${x0 + width}" style="stroke:var(--war-color-on-surface);stroke-dasharray:3 3"></path>
            <text x=${axisX} y=${hover.y} dominant-baseline="central" text-anchor=${anchor} style="font-weight:700;${num}">${hover.y >= main.top && hover.y <= main.top + main.height ? this.formatValue(Math.round((this.priceOf?.(hover.y) ?? 0) * 100) / 100) : ''}</text>`
              : ''
          }
          <text x=${sx} y=${box.height - navH - 8} text-anchor="middle" style="font-weight:700;paint-order:stroke;stroke:var(--war-color-surface);stroke-width:4px">${w[i] ? this.time(w[i].t, true) : ''}</text></g>`,
      );
    }
    if (this.ohlcLegend && w.length) {
      const key = this.active || marks[marks.length - 1]?.key;
      const c = w.find((x) => new Date(x.t).toISOString() === key) ?? w.at(-1)!;
      const prev = this.series[this.series.indexOf(c) - 1];
      const change = prev ? ((c.c - prev.c) / prev.c) * 100 : 0;
      if (this.legendTemplate)
        out.push(
          svg`<text part="ohlc" aria-hidden="true" x=${x0 + 6} y=${main.top + 14} style="font-size:0.8em;${num}">${this.legendTemplate({ open: c.o, high: c.h, low: c.l, close: c.c, volume: c.v, time: new Date(c.t).toISOString() }, change)}</text>`,
        );
      else
        out.push(
          svg`<text part="ohlc" aria-hidden="true" x=${x0 + 6} y=${main.top + 14} style="font-size:0.8em;${num}">
          <tspan style="font-weight:700"><tspan>${this.symbol}</tspan></tspan> O ${this.formatValue(c.o)} H ${this.formatValue(c.h)} L ${this.formatValue(c.l)} C ${this.formatValue(c.c)} <tspan style="fill:${change >= 0 ? this.up : this.down}">${change >= 0 ? '+' : ''}${change.toFixed(2)}%</tspan></text>`,
        );
    }

    // Navigator.
    if (this.navigator && this.series.length) {
      const s = this.series;
      const lo2 = Math.min(...s.map((c) => c.c));
      const hi2 = Math.max(...s.map((c) => c.c));
      const top = box.height - navH + 4;
      const nx = (i: number) => x0 + (i / Math.max(1, s.length - 1)) * width;
      const ny = (p: number) =>
        top + (1 - (p - lo2) / (hi2 - lo2 || 1)) * (navH - 8);
      const from = this.start;
      const to = this.start + this.window.length * this.lod;
      const set = (e: MouseEvent) => {
        const x = this.local2(e).x;
        const index = ((x - x0) / width) * (s.length - 1);
        this.offset = Math.max(
          0,
          Math.min(
            s.length - this.visibleCount,
            Math.round(s.length - index - this.visibleCount / 2),
          ),
        );
        this.emit('range-change', {
          count: this.visibleCount,
          offset: this.offset,
        });
      };
      out.push(
        svg`<g part="navigator" role="slider" tabindex="0" aria-label="History window" aria-valuemin="0" aria-valuemax=${s.length} aria-valuenow=${to}
            @click=${set} @pointermove=${(e: PointerEvent) => e.buttons && set(e)}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === 'ArrowLeft') this.panBy(5);
              else if (e.key === 'ArrowRight') this.panBy(-5);
              else return;
              e.preventDefault();
              e.stopPropagation();
            }}>
          <rect x=${x0} y=${top - 4} width=${width} height=${navH - 2} style="fill:transparent"></rect>
          <path d="M${s.map((c, i) => `${nx(i)} ${ny(c.c)}`).join('L')}" style="fill:none;stroke:var(--war-color-secondary)"></path>
          <rect x=${nx(from)} y=${top - 2} width=${Math.max(4, nx(to) - nx(from))} height=${navH - 6} style="fill:var(--war-color-primary);opacity:0.2;stroke:var(--war-color-primary)"></rect></g>`,
      );
    }

    return svg`
      <rect part="background" x="0" y="0" width=${box.width} height=${box.height} style="fill:transparent"
        @click=${(e: MouseEvent) => {
          if (this.tool === 'none') {
            this.picked = '';
            return;
          }
          const p = this.local2(e);
          const i = Math.round((p.x - x0) / slot - 0.5) + this.start;
          const price = this.priceOf?.(p.y);
          if (price !== undefined) this.placePoint(this.timeAt(i), price);
        }}></rect>
      <g
        @pointermove=${(e: PointerEvent) => this.moved(e)}
        @pointerdown=${(e: PointerEvent) => {
          const p = this.local2(e);
          this.pointers.set(e.pointerId, p.x);
          this.dragFrom = { x: p.x, offset: this.offset };
        }}
        @pointerup=${(e: PointerEvent) => {
          this.pointers.delete(e.pointerId);
          this.dragFrom = null;
        }}
        @pointerleave=${() => (this.cursor = null)}
        @wheel=${(e: WheelEvent) => this.wheel(e)}
        @keydown=${(e: KeyboardEvent) => this.keys(e)}
      >${out}</g>`;
  }

  private renderRanges() {
    if (!this.ranges?.length) return nothing;
    return html`<div
      part="ranges"
      role="group"
      aria-label="Range"
      style="display:flex;flex-wrap:wrap;gap:0.25rem;margin-block:0.25rem"
    >
      ${this.ranges.map(
        (r) =>
          html`<button type="button" @click=${() => this.setRange(r)}>
            ${r}
          </button>`,
      )}
    </div>`;
  }

  override render() {
    return html`${this.renderRanges()}<slot name="toolbar"></slot
      >${super.render()}${
        this.summary
          ? html`<p part="summary" style="font-size:0.85em">
              ${this.getSummary()}
            </p>`
          : nothing
      }`;
  }
}

defineWarElement('candlestick-chart', WarCandlestickChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-candlestick-chart': WarCandlestickChart;
  }
}
