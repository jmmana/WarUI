export type HourCycle = 'h12' | 'h23';


export interface FormatOptions {
  locale?: string;
  fiscalYearStartMonth?: number;
  /** Week numbering for `ww` and `YYYY`. Default ISO. */
  weekStartsOn?: number;
  minimalDaysInFirstWeek?: number;
  /** How a two-digit year expands when parsing. Default: pivot 70 (00–69 → 2000s). */
  twoDigitYear?: TwoDigitYearOptions;
  /** Text for the day period instead of the locale's. */
  meridiemLabels?: MeridiemLabels;
  /** More words accepted when parsing the day period. */
  meridiemAliases?: Partial<Record<'am' | 'pm', readonly string[]>>;
}


export interface MeridiemLabels {
  am: string;
  pm: string;
}


export interface TwoDigitYearOptions {
  strategy?: 'pivot' | 'window' | 'reject';
  /** pivot: values below the pivot are 20xx, the rest 19xx. */
  pivot?: number;
  /** window: the result lies within [now - past, now + future]. */
  past?: number;
  future?: number;
  /** Year the window is centred on; default the current year. */
  nowYear?: number;
}


/** Expands a two-digit year; `undefined` when the strategy rejects two-digit years. */
export function expandTwoDigitYear(
  yy: number,
  options: TwoDigitYearOptions = {},
): number | undefined {
  const strategy = options.strategy ?? 'pivot';
  if (strategy === 'reject') return undefined;
  if (strategy === 'window') {
    const now = options.nowYear ?? new Date().getUTCFullYear();
    const low = now - (options.past ?? 50);
    const century = Math.floor(low / 100) * 100;
    let year = century + yy;
    if (year < low) year += 100;
    return year;
  }
  const pivot = options.pivot ?? 70;
  return yy < pivot ? 2000 + yy : 1900 + yy;
}
