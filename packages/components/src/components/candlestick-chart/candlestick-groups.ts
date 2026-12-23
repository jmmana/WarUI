import type { CandlestickChartHost } from './candlestick-host.js';

/** Shared sync groups of connected WarCandlestickChart instances. */
export const groups = new Map<string, Set<CandlestickChartHost>>();
