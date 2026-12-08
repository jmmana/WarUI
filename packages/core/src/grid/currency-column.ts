import { numberFormatter } from '../i18n/formatters.js';
import { GridConfigError } from './create-grid.js';

export type CurrencyColumnDisplay = 'symbol' | 'code' | 'name' | 'narrowSymbol';

export interface CurrencyColumnOptions {
  readonly type?: 'currency';
  /** Fixed ISO 4217 code (any case). Wins over currencyField. */
  readonly currency?: string;
  /** Row field holding the code. */
  readonly currencyField?: string;
  readonly currencyDisplay?: CurrencyColumnDisplay;
  readonly currencySign?: 'standard' | 'accounting';
  readonly locale?: string;
  /** Stored values are integers in minor units (cents). Default false. */
  readonly minorUnits?: boolean;
  readonly onWarning?: (message: string) => void;
}

export interface CurrencyColumnDisplayResult {
  readonly kind: 'currency' | 'raw' | 'empty' | 'invalid';
  readonly text: string;
  /** Warning icon glyph, empty when there is no problem. Render it with aria-hidden. */
  readonly icon: '' | '\u26a0';
  /** Accessible name: the name form ("12.00 euros") so ambiguous symbols are disambiguated. */
  readonly label: string;
  readonly currency: string | undefined;
}

export interface CurrencyTypeColumn {
  readonly type: 'currency';
  getDisplay(
    value: unknown,
    row?: Record<string, unknown>,
  ): CurrencyColumnDisplayResult;
  resolveCurrency(row?: Record<string, unknown>): string | undefined;
  /** Compares raw stored amounts. It never converts between currencies. */
  compare(
    left: unknown,
    right: unknown,
    leftRow?: Record<string, unknown>,
    rightRow?: Record<string, unknown>,
  ): number;
  renderCell(
    element: HTMLElement,
    value: unknown,
    row?: Record<string, unknown>,
  ): void;
}

const displays: readonly string[] = ['symbol', 'code', 'name', 'narrowSymbol'];

function validCode(code: string): boolean {
  if (!/^[A-Za-z]{3}$/.test(code)) return false;
  try {
    new Intl.NumberFormat('en', { style: 'currency', currency: code });
    return true;
  } catch {
    return false;
  }
}

/** ISO 4217 minor-unit digits of a code (JPY 0, EUR 2, KWD 3), or undefined when invalid. */
export function getMinorUnitDigits(code: string): number | undefined {
  if (!validCode(code)) return undefined;
  return new Intl.NumberFormat('en', {
    style: 'currency',
    currency: code,
  }).resolvedOptions().maximumFractionDigits;
}

/**
 * Converts an integer in minor units to an exact decimal string without
 * floating-point arithmetic. Non-integer numbers round half away from zero.
 */
export function minorToDecimal(
  value: number | bigint | string,
  exponent: number,
): string | undefined {
  let big: bigint;
  if (typeof value === 'bigint') big = value;
  else if (typeof value === 'number') {
    if (!Number.isFinite(value)) return undefined;
    const r = Math.sign(value) * Math.round(Math.abs(value));
    if (!Number.isSafeInteger(r)) return undefined;
    big = BigInt(r);
  } else {
    const t = value.trim();
    if (!/^[+-]?\d+$/.test(t)) return undefined;
    big = BigInt(t);
  }
  const zero = BigInt(0);
  const neg = big < zero;
  let digits = (neg ? -big : big).toString();
  if (exponent > 0) {
    digits = digits.padStart(exponent + 1, '0');
    digits = `${digits.slice(0, -exponent)}.${digits.slice(-exponent)}`;
  }
  return (neg && /[1-9]/.test(digits) ? '-' : '') + digits;
}

/** Returns a finite number, a numeric string, or the sentinel strings 'empty' or 'invalid'. */
function toAmount(value: unknown): number | string {
  if (value === null || value === undefined || value === '') return 'empty';
  if (typeof value === 'number')
    return Number.isFinite(value) ? value : 'invalid';
  if (typeof value === 'bigint') return value.toString();
  if (typeof value === 'string') {
    const t = value.trim();
    if (!t) return 'invalid';
    return Number.isFinite(Number(t)) ? t : 'invalid';
  }
  return 'invalid';
}

/** Currency column type built on the number column behaviour. */
export function createCurrencyColumn(
  options: CurrencyColumnOptions = {},
): CurrencyTypeColumn {
  if (options.type !== undefined && options.type !== 'currency')
    throw new GridConfigError('type', 'expected "currency"');
  const display = options.currencyDisplay ?? 'symbol';
  if (!displays.includes(display))
    throw new GridConfigError(
      'currencyDisplay',
      'expected "symbol", "code", "name" or "narrowSymbol"',
    );
  const locale = options.locale ?? 'en-US';
  try {
    Intl.getCanonicalLocales(locale);
  } catch {
    throw new GridConfigError('locale', 'expected a valid BCP 47 tag');
  }
  const sign = options.currencySign ?? 'standard';
  const minor = options.minorUnits === true;
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));
  const warned = new Set<string>();
  const warnOnce = (key: string, message: string) => {
    if (warned.has(key)) return;
    warned.add(key);
    warn(message);
  };
  const resolve = (row?: Record<string, unknown>): string | undefined => {
    if (options.currency !== undefined) return options.currency.trim();
    if (options.currencyField !== undefined && row) {
      const v = row[options.currencyField];
      if (typeof v === 'string' && v.trim()) return v.trim();
    }
    return undefined;
  };
  const fmt = (code: string, d: CurrencyColumnDisplay) =>
    numberFormatter(locale, {
      style: 'currency',
      currency: code,
      currencyDisplay: d,
      currencySign: sign,
    });

  const getDisplay = (
    value: unknown,
    row?: Record<string, unknown>,
  ): CurrencyColumnDisplayResult => {
    const amount = toAmount(value);
    if (amount === 'empty')
      return {
        kind: 'empty',
        text: '\u2014',
        label: 'empty',
        icon: '',
        currency: undefined,
      };
    const code = resolve(row);
    if (amount === 'invalid') {
      const text = String(value);
      return { kind: 'invalid', text, label: text, icon: '', currency: code };
    }
    let decimal: string | number = amount;
    if (minor) {
      const exp = code !== undefined ? (getMinorUnitDigits(code) ?? 2) : 2;
      const converted = minorToDecimal(amount, exp);
      if (converted === undefined)
        return {
          kind: 'invalid',
          text: String(value),
          label: String(value),
          icon: '',
          currency: code,
        };
      decimal = converted;
    }
    const raw = String(decimal);
    if (code === undefined || !validCode(code)) {
      warnOnce(
        code ?? '',
        code === undefined
          ? 'WarGrid: missing currency code'
          : `WarGrid: invalid currency code "${code}"`,
      );
      return {
        kind: 'raw',
        text: raw,
        icon: '\u26a0',
        label: `${raw}, invalid currency code`,
        currency: code,
      };
    }
    const upper = code.toUpperCase();
    const input = decimal as unknown as number;
    return {
      kind: 'currency',
      text: fmt(upper, display).format(input),
      label: fmt(upper, 'name').format(input),
      icon: '',
      currency: upper,
    };
  };

  const sortKey = (value: unknown): number | undefined => {
    const a = toAmount(value);
    if (a === 'empty' || a === 'invalid') return undefined;
    const n = Number(a);
    return Number.isNaN(n) ? undefined : n;
  };

  return {
    type: 'currency',
    getDisplay,
    resolveCurrency: resolve,
    compare(left, right) {
      const a = sortKey(left);
      const b = sortKey(right);
      if (a === undefined || b === undefined)
        return a === b ? 0 : a === undefined ? 1 : -1;
      return a < b ? -1 : a > b ? 1 : 0;
    },
    renderCell(element, value, row) {
      const shown = getDisplay(value, row);
      element.style.textAlign = 'end';
      element.textContent = shown.text;
      if (shown.icon) {
        const icon = element.ownerDocument.createElement('span');
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = ` ${shown.icon}`;
        element.append(icon);
      }
      element.setAttribute('aria-label', shown.label);
      if (shown.currency) element.dataset.currency = shown.currency;
      else delete element.dataset.currency;
    },
  };
}
