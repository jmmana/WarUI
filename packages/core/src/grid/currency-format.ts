import { numberFormatter } from '../i18n/formatters.js';
import { GridConfigError } from './create-grid.js';

export type CurrencyDisplay = 'symbol' | 'narrowSymbol' | 'code' | 'name';
export type CurrencySign = 'standard' | 'accounting';

export interface CurrencyColumn {
  readonly id: string;
  /** Fixed ISO 4217 code. Takes precedence over currencyField. */
  readonly currency?: string;
  /** Row field that holds the code. */
  readonly currencyField?: string;
  /** Overrides the ISO minor-unit digits. */
  readonly minimumFractionDigits?: number;
  readonly maximumFractionDigits?: number;
}

export interface CurrencyFormattingOptions {
  readonly columns: readonly CurrencyColumn[];
  readonly locale?: string;
  readonly currencyDisplay?: CurrencyDisplay;
  readonly currencySign?: CurrencySign;
  readonly onWarning?: (message: string) => void;
}

export interface CurrencyDisplayResult {
  readonly kind: 'currency' | 'raw' | 'empty' | 'invalid';
  readonly text: string;
  /** Accessible name. Uses the name form, e.g. '12 euros'. */
  readonly label: string;
  readonly currency: string | undefined;
}

export interface CurrencyTotal {
  readonly currency: string;
  /** Sum of the amounts as a number. For exact money use minor units or decimals. */
  readonly amount: number;
  readonly text: string;
}

export interface CurrencyFormatting {
  getDisplay(
    columnId: string,
    value: unknown,
    row?: Record<string, unknown>,
  ): CurrencyDisplayResult;
  /** Resolves: fixed currency, then currencyField of the row, else undefined. */
  resolveCurrency(
    columnId: string,
    row?: Record<string, unknown>,
  ): string | undefined;
  /** Totals grouped by currency code. Never mixes codes. */
  total(
    columnId: string,
    rows: readonly Record<string, unknown>[],
  ): readonly CurrencyTotal[];
  setLocale(locale: string): void;
  setCurrencyDisplay(display: CurrencyDisplay): void;
  setCurrencySign(sign: CurrencySign): void;
  renderCell(
    columnId: string,
    element: HTMLElement,
    value: unknown,
    row?: Record<string, unknown>,
  ): void;
}

const displays: readonly string[] = ['symbol', 'narrowSymbol', 'code', 'name'];

function validCode(code: string): boolean {
  if (!/^[A-Za-z]{3}$/.test(code)) return false;
  try {
    new Intl.NumberFormat('en', { style: 'currency', currency: code });
    return true;
  } catch {
    return false;
  }
}

function toNumber(value: unknown): number | 'empty' | 'invalid' {
  if (value === null || value === undefined || value === '') return 'empty';
  if (typeof value === 'number')
    return Number.isFinite(value) ? value : 'invalid';
  if (typeof value === 'bigint') return Number(value);
  if (typeof value === 'string' && value.trim()) {
    const n = Number(value);
    return Number.isFinite(n) ? n : 'invalid';
  }
  return 'invalid';
}

/** Currency display with fixed or per-row ISO 4217 codes and grouped totals. */
export function createCurrencyFormatting(
  options: CurrencyFormattingOptions,
): CurrencyFormatting {
  if (!Array.isArray(options?.columns))
    throw new GridConfigError('columns', 'expected an array');
  let locale = options.locale ?? 'en-US';
  let display: CurrencyDisplay = options.currencyDisplay ?? 'symbol';
  let sign: CurrencySign = options.currencySign ?? 'standard';
  const checkDisplay = (d: string) => {
    if (!displays.includes(d))
      throw new GridConfigError(
        'currencyDisplay',
        'expected "symbol", "narrowSymbol", "code" or "name"',
      );
  };
  const checkSign = (s: string) => {
    if (s !== 'standard' && s !== 'accounting')
      throw new GridConfigError(
        'currencySign',
        'expected "standard" or "accounting"',
      );
  };
  checkDisplay(display);
  checkSign(sign);
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));
  const cols = new Map<string, CurrencyColumn>();
  const defs: readonly CurrencyColumn[] = options.columns;
  defs.forEach((c: CurrencyColumn, i: number) => {
    if (typeof c.id !== 'string' || !c.id)
      throw new GridConfigError(`columns[${i}].id`, 'expected a string');
    cols.set(c.id, c);
  });
  const need = (id: string): CurrencyColumn => {
    const c = cols.get(id);
    if (!c) throw new GridConfigError('columnId', `unknown column "${id}"`);
    return c;
  };
  const warned = new Set<string>();
  const warnOnce = (code: string) => {
    if (warned.has(code)) return;
    warned.add(code);
    warn(`WarGrid: invalid currency code "${code}"`);
  };
  const fmt = (
    c: CurrencyColumn,
    code: string,
    cd: CurrencyDisplay,
  ): Intl.NumberFormat => {
    const o: Intl.NumberFormatOptions = {
      style: 'currency',
      currency: code,
      currencyDisplay: cd,
      currencySign: sign,
    };
    if (c.minimumFractionDigits !== undefined)
      o.minimumFractionDigits = c.minimumFractionDigits;
    if (c.maximumFractionDigits !== undefined)
      o.maximumFractionDigits = c.maximumFractionDigits;
    return numberFormatter(locale, o);
  };
  const resolve = (
    id: string,
    row?: Record<string, unknown>,
  ): string | undefined => {
    const c = need(id);
    if (c.currency !== undefined) return c.currency;
    if (c.currencyField !== undefined && row) {
      const v = row[c.currencyField];
      if (typeof v === 'string' && v.trim()) return v.trim();
    }
    return undefined;
  };

  const getDisplay = (
    id: string,
    value: unknown,
    row?: Record<string, unknown>,
  ): CurrencyDisplayResult => {
    const c = need(id);
    const n = toNumber(value);
    if (n === 'empty')
      return {
        kind: 'empty',
        text: '\u2014',
        label: 'empty',
        currency: undefined,
      };
    const code = resolve(id, row);
    if (n === 'invalid') {
      const text = String(value);
      return { kind: 'invalid', text, label: text, currency: code };
    }
    const raw = String(n);
    if (code === undefined) {
      warn(`WarGrid: missing currency code in column "${id}"`);
      return { kind: 'raw', text: raw, label: raw, currency: undefined };
    }
    if (!validCode(code)) {
      warnOnce(code);
      return { kind: 'raw', text: raw, label: raw, currency: code };
    }
    const upper = code.toUpperCase();
    return {
      kind: 'currency',
      text: fmt(c, upper, display).format(n),
      label: fmt(c, upper, 'name').format(n),
      currency: upper,
    };
  };

  return {
    getDisplay,
    resolveCurrency: resolve,
    total(id, rows) {
      const c = need(id);
      const sums = new Map<string, number>();
      for (const row of rows) {
        const code = resolve(id, row);
        const n = toNumber(row[c.id]);
        if (code === undefined || typeof n !== 'number' || !validCode(code)) {
          if (code !== undefined && !validCode(code)) warnOnce(code);
          continue;
        }
        const key = code.toUpperCase();
        sums.set(key, (sums.get(key) ?? 0) + n);
      }
      return [...sums.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([currency, amount]) => ({
          currency,
          amount,
          text: fmt(c, currency, display).format(amount),
        }));
    },
    setLocale(next) {
      try {
        Intl.getCanonicalLocales(next);
      } catch {
        throw new GridConfigError('locale', 'expected a valid BCP 47 tag');
      }
      locale = next;
    },
    setCurrencyDisplay(d) {
      checkDisplay(d);
      display = d;
    },
    setCurrencySign(s) {
      checkSign(s);
      sign = s;
    },
    renderCell(id, element, value, row) {
      const shown = getDisplay(id, value, row);
      element.style.textAlign = 'end';
      element.textContent = shown.text;
      element.setAttribute('aria-label', shown.label);
      if (shown.currency) element.dataset.currency = shown.currency;
      else delete element.dataset.currency;
    },
  };
}
