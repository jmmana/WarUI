/** Number, currency, percent and unit formatting for pivot cells. No DOM access. */

export type WarPivotGridCellKind =
  'value' | 'subtotal' | 'grandTotal' | 'header';

export interface WarPivotGridNumberFormat {
  style?: 'decimal' | 'currency' | 'percent' | 'unit';
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  useGrouping?: boolean;
  signDisplay?: 'auto' | 'always' | 'exceptZero' | 'never';
  currency?: string;
  currencyDisplay?: 'symbol' | 'narrowSymbol' | 'code' | 'name';
  currencySign?: 'standard' | 'accounting';
  /** `ratio` (0.25 is 25%, default) or `percent` (25 is 25%). */
  inputScale?: 'ratio' | 'percent';
  notation?: 'standard' | 'compact';
  compactDisplay?: 'short' | 'long';
  unit?: string;
  unitDisplay?: 'short' | 'narrow' | 'long';
  locale?: string;
}

/** What to draw in cells without data. */
export interface WarPivotGridEmptyDisplay {
  /** Cells with no contributing record. `zero` draws the formatted zero. */
  noData?: string;
  /** Cells whose aggregate is null. */
  nullValue?: string;
  className?: string;
}

export interface WarPivotGridFormatOverride {
  match: {
    rowPath?: readonly string[];
    columnPath?: readonly string[];
    field?: string;
    predicate?: (ctx: WarPivotGridCellContext) => boolean;
  };
  format: WarPivotGridNumberFormat;
  priority?: number;
}

/** What renderers, rules and predicates know about one cell. */
export interface WarPivotGridCellContext {
  rawValue: unknown;
  formattedValue: string;
  field: string;
  valueIndex: number;
  rowPath: readonly string[];
  columnPath: readonly string[];
  cellKind: WarPivotGridCellKind;
  empty: boolean;
  /** Redraws this cell. */
  refresh?: () => void;
}

export interface FormatStats {
  constructed: number;
  hits: number;
  formatted: number;
}

const isNum = (n: unknown): n is number =>
  typeof n === 'number' && Number.isFinite(n);

/** Locale aware formatter cache; one `Intl.NumberFormat` per (locale, options). */
export class FormatterCache {
  readonly stats: FormatStats = { constructed: 0, hits: 0, formatted: 0 };
  private readonly map = new Map<string, Intl.NumberFormat>();
  cacheSize = 256;

  get(
    locale: string | undefined,
    o: Intl.NumberFormatOptions,
  ): Intl.NumberFormat {
    const key = `${locale ?? ''}|${JSON.stringify(o)}`;
    const hit = this.cacheSize > 0 ? this.map.get(key) : undefined;
    if (hit) {
      this.stats.hits++;
      return hit;
    }
    const f = new Intl.NumberFormat(locale, o);
    this.stats.constructed++;
    if (this.cacheSize > 0) {
      if (this.map.size >= this.cacheSize) {
        const first = this.map.keys().next().value;
        if (first !== undefined) this.map.delete(first);
      }
      this.map.set(key, f);
    }
    return f;
  }

  clear(): void {
    this.map.clear();
  }
}

const unitOk = new Map<string, boolean>();
function supportedUnit(unit: string, locale: string | undefined): boolean {
  const hit = unitOk.get(unit);
  if (hit !== undefined) return hit;
  let ok = true;
  try {
    new Intl.NumberFormat(locale, { style: 'unit', unit });
  } catch {
    ok = false;
  }
  unitOk.set(unit, ok);
  return ok;
}

/** Turns the public format into Intl options; invalid parts are reported and dropped. */
export function toIntlOptions(
  f: WarPivotGridNumberFormat,
  locale: string | undefined,
  warn: (m: string) => void,
): Intl.NumberFormatOptions {
  const o: Intl.NumberFormatOptions = {};
  let style = f.style ?? 'decimal';
  if (style === 'currency') {
    const code = (f.currency ?? '').toUpperCase();
    if (!/^[A-Z]{3}$/.test(code)) {
      warn(
        `invalid currency code "${f.currency ?? ''}"; using a decimal format`,
      );
      style = 'decimal';
    } else {
      o.currency = code;
      if (f.currencyDisplay) o.currencyDisplay = f.currencyDisplay;
      if (f.currencySign) o.currencySign = f.currencySign;
    }
  }
  if (style === 'unit') {
    if (!f.unit || !supportedUnit(f.unit, locale)) {
      warn(`unsupported unit "${f.unit ?? ''}"; using a decimal format`);
      style = 'decimal';
    } else {
      o.unit = f.unit;
      if (f.unitDisplay) o.unitDisplay = f.unitDisplay;
    }
  }
  o.style = style;
  let min = f.minimumFractionDigits;
  let max = f.maximumFractionDigits;
  if (min !== undefined && max !== undefined && min > max) {
    warn(
      `minimumFractionDigits (${min}) is greater than maximumFractionDigits (${max}); using defaults`,
    );
    min = undefined;
    max = undefined;
  }
  if (min !== undefined) o.minimumFractionDigits = min;
  if (max !== undefined) o.maximumFractionDigits = max;
  if (style === 'decimal' && min === undefined && max === undefined)
    o.maximumFractionDigits = 2;
  if (f.useGrouping !== undefined) o.useGrouping = f.useGrouping;
  if (f.signDisplay) o.signDisplay = f.signDisplay;
  if (f.notation) o.notation = f.notation;
  if (f.compactDisplay) o.compactDisplay = f.compactDisplay;
  return o;
}

/** Formats one number; `undefined` when the value is not a finite number. */
export function formatNumber(
  v: number,
  f: WarPivotGridNumberFormat,
  locale: string | undefined,
  cache: FormatterCache,
  warn: (m: string) => void,
): string | undefined {
  if (!isNum(v)) return undefined;
  const loc = f.locale ?? locale;
  const o = toIntlOptions(f, loc, warn);
  const scaled =
    o.style === 'percent' && f.inputScale === 'percent' ? v / 100 : v;
  cache.stats.formatted++;
  return cache.get(loc, o).format(scaled);
}

/** Full number for tooltips: the field's fraction digits, standard notation. */
export function formatFull(
  v: number,
  f: WarPivotGridNumberFormat,
  locale: string | undefined,
  cache: FormatterCache,
  warn: (m: string) => void,
): string | undefined {
  return formatNumber(v, { ...f, notation: 'standard' }, locale, cache, warn);
}

const wild = (a: readonly string[] | undefined, b: readonly string[]) =>
  !a || a.every((seg, i) => seg === '*' || seg === b[i]);

/** Overrides that apply to a cell, highest priority first. */
export function matchingOverride(
  overrides: readonly WarPivotGridFormatOverride[],
  ctx: WarPivotGridCellContext,
): WarPivotGridFormatOverride | undefined {
  let best: WarPivotGridFormatOverride | undefined;
  for (const o of overrides) {
    const m = o.match;
    if (m.field !== undefined && m.field !== ctx.field) continue;
    if (!wild(m.rowPath, ctx.rowPath) || !wild(m.columnPath, ctx.columnPath))
      continue;
    if (m.rowPath && m.rowPath.length > ctx.rowPath.length) continue;
    if (m.columnPath && m.columnPath.length > ctx.columnPath.length) continue;
    if (m.predicate) {
      try {
        if (!m.predicate(ctx)) continue;
      } catch {
        continue;
      }
    }
    if (!best || (o.priority ?? 0) >= (best.priority ?? 0)) best = o;
  }
  return best;
}
