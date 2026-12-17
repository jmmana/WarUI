import { CandlestickBaseSeriesProperties } from './candlestick-base-series-properties.js';
import { svg } from 'lit';
import type { WarCandlestickChartIndicator } from './candle-indicators.js';
import type { WarCandlestickChartModuleName } from './candle-modules.js';
import { type WarCandlestickChartEventMap } from './candle-types.js';
import type { WarCandlestickChartTool, WarCandlestickChartDrawing, WarCandlestickChartMarker, WarCandlestickChartOrder, WarCandlestickChartAlert, WarCandlestickChartSeries } from './candlestick-types.js';
import { line, time } from './candlestick-data.js';
import { indicator } from './candlestick-indicators-api.js';
import { keys } from './candlestick-interaction.js';

/** Propiedades reactivas de indicadores, dibujos, alertas, navegación y rendimiento de `WarCandlestickChart`. */
export class CandlestickBaseOverlayProperties extends CandlestickBaseSeriesProperties {
  static override properties = {
    ...CandlestickBaseSeriesProperties.properties,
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
  declare workerFactory: (() => object) | undefined;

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

  declare tabularNumbers: boolean;

  declare private cursor: { x: number; y: number } | null;

  declare private pending: { time: number; price: number }[];

  declare private picked: string;

  declare private syncTime: number | null;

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

  constructor() {
    super();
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
    this.renderer = 'auto';
    this.autoThreshold = 1500;
    this.worker = false;
    this.incremental = true;
    this.staticFallback = false;
    this.hydrated = false;
    this.tabularNumbers = false;
    this.cursor = null;
    this.pending = [];
    this.picked = '';
    this.syncTime = null;
  }
}
