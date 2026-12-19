import { CandlestickBaseBehavior } from './candlestick-base-behavior.js';
import { type WarCandlestickChartCandle, type WarCandlestickChartAdjustment, type WarCandlestickChartFields } from './candle-data.js';
import type { WarCandlestickChartType, WarCandlestickChartScale, WarCandlestickChartSession } from './candlestick-types.js';
import { up, down, time } from './candlestick-data.js';
import { record } from './candlestick-canvas.js';

/** Propiedades reactivas de tipo de gráfico, escala, campos, sesiones y volumen de `WarCandlestickChart`. */
export class CandlestickBaseSeriesProperties extends CandlestickBaseBehavior {
  static override properties = {
    ...CandlestickBaseBehavior.properties,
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
  }
}
