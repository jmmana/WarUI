import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { candlestickEvents } from './candle-types.js';
import { CandlestickBaseSeriesProperties } from './candlestick-base-series-properties.js';
import { CandlestickBaseOverlayProperties } from './candlestick-base-overlay-properties.js';

export type { WarCandlestickChartType, WarCandlestickChartScale, WarCandlestickChartTool, WarCandlestickChartDrawing, WarCandlestickChartMarker, WarCandlestickChartOrder, WarCandlestickChartAlert, WarCandlestickChartSession, WarCandlestickChartSeries, WarCandlestickChartView, CandleWorkerLike } from './candlestick-types.js';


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
export class WarCandlestickChart extends CandlestickBaseOverlayProperties {
  static override properties = {
    ...CandlestickBaseSeriesProperties.properties,
    ...CandlestickBaseOverlayProperties.properties,
  };

  /** Loaded when one of their properties leaves its default. */
  static override features = defineFeatures({
    navigator: {
      props: { navigator: false },
      load: () => import('./features/navigator.js'),
    },
    indicators: {
      props: { indicators: [], alerts: undefined },
      load: () => import('./features/indicators.js'),
    },
    drawings: {
      props: { drawings: [], tool: 'none' },
      load: () => import('./features/drawings.js'),
    },
    annotations: {
      props: {
        orders: undefined,
        markers: undefined,
        alerts: undefined,
        compare: undefined,
      },
      load: () => import('./features/annotations.js'),
    },
    transforms: {
      props: {
        trades: undefined,
        adjustments: undefined,
        session: undefined,
        timeframe: 'raw',
        maxCandles: 0,
      },
      load: () => import('./features/transforms.js'),
    },
  });

  /** The names of the events this chart raises. */
  static readonly events = candlestickEvents;

  constructor() {
    super();
    this.height = 360;
    this.legend = 'none';
    this.selectionMode = 'single';
  }
}

defineWarElement('candlestick-chart', WarCandlestickChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-candlestick-chart': WarCandlestickChart;
  }
}
