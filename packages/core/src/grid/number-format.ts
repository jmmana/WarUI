import { numberFormatter } from '../i18n/formatters.js';
import { GridConfigError } from './create-grid.js';

export interface NumberFormatColumn {
  readonly id: string;
  /** Overrides the grid locale for this column. */
  readonly locale?: string;
  /** Passed to Intl.NumberFormat. */
  readonly numberFormat?: Intl.NumberFormatOptions;
}

export interface NumberFormattingOptions {
  readonly columns: readonly NumberFormatColumn[];
  /** Grid-level locale. Defaults to 'en-US'. */
  readonly locale?: string;
  /** Placeholder for null, undefined and ''. Defaults to an em dash. */
  readonly nullAs?: string;
  readonly nanText?: string;
  readonly infinityText?: string;
}

export interface NumberDisplay {
  readonly kind: 'number' | 'empty' | 'nan' | 'infinity' | 'invalid';
  readonly text: string;
  /** Accessible name: the formatted text, or 'empty'. */
  readonly label: string;
  /** Full standard value for compact notation, otherwise empty. */
  readonly description: string;
}

export interface NumberFormatting {
  getDisplay(columnId: string, value: unknown): NumberDisplay;
  getLocale(columnId: string): string;
  setLocale(locale: string): void;
  setColumnLocale(columnId: string, locale: string | undefined): void;
  setNumberFormat(columnId: string, format: Intl.NumberFormatOptions): void;
  /** Always 'end': numeric cells align to the end side. */
  getAlign(): 'end';
  /** Compares raw values. Non-numeric values sort last. */
  compare(left: unknown, right: unknown): number;
  sort<T>(
    rows: readonly T[],
    getValue: (row: T) => unknown,
    direction?: 'asc' | 'desc',
  ): T[];
  renderCell(columnId: string, element: HTMLElement, value: unknown): void;
}

type Parsed = number | bigint | 'empty' | 'invalid';

function parse(value: unknown): Parsed {
  if (value === null || value === undefined || value === '') return 'empty';
  if (typeof value === 'number' || typeof value === 'bigint') return value;
  if (typeof value === 'string') {
    const text = value.trim();
    if (/^[+-]?\d+$/.test(text)) {
      const n = Number(text);
      return Number.isSafeInteger(n) ? n : BigInt(text);
    }
    const n = Number(text);
    return text === '' || Number.isNaN(n) ? 'invalid' : n;
  }
  return 'invalid';
}

const numeric = (p: Parsed): p is number | bigint =>
  typeof p === 'bigint' || (typeof p === 'number' && !Number.isNaN(p));

function checkLocale(locale: unknown, path: string): string {
  try {
    const found =
      typeof locale === 'string'
        ? Intl.getCanonicalLocales(locale)[0]
        : undefined;
    if (found) return found;
  } catch {
    // fall through
  }
  throw new GridConfigError(path, 'expected a valid BCP 47 locale tag');
}

/** Locale-aware number display. Formatting is display only: sort and filter use raw values. */
export function createNumberFormatting(
  options: NumberFormattingOptions,
): NumberFormatting {
  const isArray: (value: unknown) => boolean = Array.isArray;
  if (!isArray(options?.columns))
    throw new GridConfigError('columns', 'expected an array');
  let gridLocale = checkLocale(options.locale ?? 'en-US', 'locale');
  const nullAs = options.nullAs ?? '\u2014';
  const nanText = options.nanText ?? 'NaN';
  const infinityText = options.infinityText ?? '\u221e';
  const locales = new Map<string, string>();
  const formats = new Map<string, Intl.NumberFormatOptions>();
  const known = new Set<string>();
  options.columns.forEach((c, i) => {
    if (typeof c?.id !== 'string' || !c.id)
      throw new GridConfigError(`columns[${i}].id`, 'expected a string');
    known.add(c.id);
    if (c.locale !== undefined)
      locales.set(c.id, checkLocale(c.locale, `columns[${i}].locale`));
    formats.set(c.id, c.numberFormat ?? {});
  });
  const need = (id: string) => {
    if (!known.has(id))
      throw new GridConfigError('columnId', `unknown column "${id}"`);
  };
  const localeOf = (id: string) => locales.get(id) ?? gridLocale;
  const fmt = (id: string) =>
    numberFormatter(localeOf(id), formats.get(id) ?? {});

  const display = (id: string, value: unknown): NumberDisplay => {
    need(id);
    const p = parse(value);
    if (p === 'empty')
      return { kind: 'empty', text: nullAs, label: 'empty', description: '' };
    if (p === 'invalid') {
      const text = String(value);
      return { kind: 'invalid', text, label: text, description: '' };
    }
    if (typeof p === 'number' && Number.isNaN(p))
      return { kind: 'nan', text: nanText, label: nanText, description: '' };
    if (typeof p === 'number' && !Number.isFinite(p)) {
      const text = p < 0 ? `-${infinityText}` : infinityText;
      return { kind: 'infinity', text, label: text, description: '' };
    }
    const text = fmt(id).format(p);
    const compact = (formats.get(id) ?? {}).notation === 'compact';
    const description = compact
      ? numberFormatter(localeOf(id), {
          maximumFractionDigits: 20,
        }).format(p)
      : '';
    return { kind: 'number', text, label: text, description };
  };
  const compare = (left: unknown, right: unknown): number => {
    const a = parse(left);
    const b = parse(right);
    const an = numeric(a);
    const bn = numeric(b);
    if (!an || !bn) return an === bn ? 0 : an ? -1 : 1;
    return a < b ? -1 : a > b ? 1 : 0;
  };

  return {
    getDisplay: display,
    getLocale(id) {
      need(id);
      return localeOf(id);
    },
    setLocale(locale) {
      gridLocale = checkLocale(locale, 'locale');
    },
    setColumnLocale(id, locale) {
      need(id);
      if (locale === undefined) locales.delete(id);
      else locales.set(id, checkLocale(locale, 'locale'));
    },
    setNumberFormat(id, format) {
      need(id);
      try {
        numberFormatter(localeOf(id), format);
      } catch (error) {
        throw new GridConfigError(
          'numberFormat',
          error instanceof Error ? error.message : 'invalid format',
        );
      }
      formats.set(id, format);
    },
    getAlign: () => 'end',
    compare,
    sort(rows, getValue, direction = 'asc') {
      const sign = direction === 'desc' ? -1 : 1;
      return rows
        .map((row, index) => ({ row, index, value: getValue(row) }))
        .sort((x, y) => {
          const a = numeric(parse(x.value));
          const b = numeric(parse(y.value));
          if (!a || !b) return a === b ? x.index - y.index : a ? -1 : 1;
          return sign * compare(x.value, y.value) || x.index - y.index;
        })
        .map((e) => e.row);
    },
    renderCell(id, element, value) {
      const shown = display(id, value);
      element.style.textAlign = 'end';
      element.textContent = shown.text;
      element.setAttribute('aria-label', shown.label);
      if (shown.description)
        element.setAttribute('aria-description', shown.description);
      else element.removeAttribute('aria-description');
    },
  };
}
