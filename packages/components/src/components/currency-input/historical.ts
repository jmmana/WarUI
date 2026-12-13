import type {
  WarCurrencyInputDefinition,
  WarCurrencyInputDefinitions,
} from './money.js';

/** One period in which a currency had these rules. `to` is the last year. */
export interface WarCurrencyInputPeriod {
  from: number;
  to: number;
  symbol: string;
  decimals: number;
  name?: string;
}

export type WarCurrencyInputHistory = Readonly<
  Record<string, readonly WarCurrencyInputPeriod[]>
>;

export interface WarCurrencyInputHistoricalRules extends WarCurrencyInputDefinition {
  /** The currency was already replaced, or did not exist yet, in that year. */
  fallback: boolean;
}

/** Former national currencies replaced by the euro, and a redenomination. */
export const historicalCurrencies: WarCurrencyInputHistory = {
  DEM: [
    { from: 1948, to: 2001, symbol: 'DM', decimals: 2, name: 'Deutsche Mark' },
  ],
  FRF: [
    { from: 1960, to: 2001, symbol: 'F', decimals: 2, name: 'French franc' },
  ],
  ITL: [
    { from: 1861, to: 2001, symbol: '₤', decimals: 0, name: 'Italian lira' },
  ],
  ESP: [
    {
      from: 1868,
      to: 2001,
      symbol: 'Pts',
      decimals: 0,
      name: 'Spanish peseta',
    },
  ],
  GRD: [
    { from: 1954, to: 2000, symbol: 'Δρχ', decimals: 0, name: 'Greek drachma' },
  ],
  TRY: [
    { from: 1923, to: 2004, symbol: 'TL', decimals: 0, name: 'Turkish lira' },
    { from: 2005, to: 9999, symbol: '₺', decimals: 2, name: 'Turkish lira' },
  ],
};

/**
 * The rules of `code` in `year`. Years before the first period or after the
 * last use the nearest period and set `fallback`. Codes with no history
 * return `undefined`, so the platform rules apply.
 */
export function historicalRules(
  code: string,
  year: number,
  history: WarCurrencyInputHistory = historicalCurrencies,
): WarCurrencyInputHistoricalRules | undefined {
  const periods = history[code];
  if (!periods?.length || !Number.isFinite(year)) return undefined;
  const found = periods.find((p) => year >= p.from && year <= p.to);
  const nearest =
    found ??
    (year < periods[0]!.from ? periods[0]! : periods[periods.length - 1]!);
  return {
    symbol: nearest.symbol,
    decimals: nearest.decimals,
    ...(nearest.name ? { name: nearest.name } : {}),
    fallback: !found,
  };
}

/** Definitions for every code in `codes` that has history in `year`. */
export function historicalDefinitions(
  codes: readonly string[],
  year: number,
  history?: WarCurrencyInputHistory,
): WarCurrencyInputDefinitions {
  const out: Record<string, WarCurrencyInputDefinition> = {};
  for (const code of codes) {
    const rules = historicalRules(code, year, history);
    if (rules) {
      const { symbol, decimals, name } = rules;
      out[code] = { symbol, decimals, ...(name ? { name } : {}) };
    }
  }
  return out;
}
