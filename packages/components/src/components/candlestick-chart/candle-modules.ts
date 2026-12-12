/** Optional parts of the chart, fetched when a feature needs them. */
export const moduleLoaders = {
  /** Heikin-ashi, renko, range bars and line break. */
  shapes: () => import('./candle-shapes.js'),
  /** Doji, hammer and engulfing detection. */
  patterns: () => import('./candle-patterns.js'),
} as const;

export type WarCandlestickChartModuleName = keyof typeof moduleLoaders;

export type WarCandlestickChartModules = {
  [K in WarCandlestickChartModuleName]: Awaited<
    ReturnType<(typeof moduleLoaders)[K]>
  >;
};
