import { GridConfigError } from './create-grid.js';

export type NumberAlign = 'left' | 'right' | 'center';
export type NegativeStyle = 'minus' | 'parentheses' | 'red';

export interface NumberColumnOptions {
  /** The number type. */
  readonly type?: 'number';
  /** Passed to Intl.NumberFormat. */
  readonly numberFormat?: Intl.NumberFormatOptions;
  /** Locale tag. Defaults to the runtime locale. */
  readonly locale?: string;
  /** Cell and header alignment. Defaults to 'right'. */
  readonly align?: NumberAlign;
  /** Defaults to 'minus'. 'red' keeps the minus sign as a non-color indicator. */
  readonly negativeStyle?: NegativeStyle;
  /** Shown for null, undefined and the empty string. Defaults to an em dash. */
  readonly nullAs?: string;
  /** Token for NaN. Defaults to 'NaN'. */
  readonly nanText?: string;
  /** Token for Infinity. Defaults to the infinity sign. */
  readonly infinityText?: string;
}

export interface NumberCellDisplay {
  readonly kind: 'number' | 'empty' | 'nan' | 'infinity' | 'invalid';
  /** Visible text. */
  readonly text: string;
  /** Screen reader text: the formatted value, or 'empty'. */
  readonly label: string;
  readonly negative: boolean;
}

export interface NumberColumn {
  readonly type: 'number';
  getDisplay(value: unknown): NumberCellDisplay;
  getAlign(): NumberAlign;
  /** Alignment of the header, equal to the cell alignment. */
  getHeaderAlign(): NumberAlign;
  getCellStyle(): Readonly<Record<string, string>>;
  /** Compares raw numeric values. Empty and non-numeric values sort last. */
  compare(left: unknown, right: unknown): number;
  /** Returns a sorted copy. Empty values stay last in both directions. */
  sort<T>(
    rows: readonly T[],
    getValue: (row: T) => unknown,
    direction?: 'asc' | 'desc',
  ): T[];
  setLocale(locale: string): void;
  setNumberFormat(format: Intl.NumberFormatOptions): void;
  setNegativeStyle(style: NegativeStyle): void;
  renderCell(element: HTMLElement, value: unknown): void;
}

type Parsed = number | bigint | 'empty' | 'invalid';

function parse(value: unknown): Parsed {
  if (value === null || value === undefined || value === '') return 'empty';
  if (typeof value === 'number' || typeof value === 'bigint') return value;
  if (typeof value === 'string') {
    const text = value.trim();
    if (!text) return 'invalid';
    if (/^[+-]?\d+$/.test(text)) {
      const n = Number(text);
      return Number.isSafeInteger(n) ? n : BigInt(text);
    }
    const n = Number(text);
    return Number.isNaN(n) ? 'invalid' : n;
  }
  return 'invalid';
}

const isNumeric = (p: Parsed): p is number | bigint =>
  typeof p === 'number' ? !Number.isNaN(p) : typeof p === 'bigint';

/** Creates the built-in number column behaviour: formatting, alignment and numeric sorting. */
export function createNumberColumn(
  options: NumberColumnOptions = {},
): NumberColumn {
  if (options.type !== undefined && options.type !== 'number')
    throw new GridConfigError('type', 'expected "number"');
  const align = options.align ?? 'right';
  if (align !== 'left' && align !== 'right' && align !== 'center')
    throw new GridConfigError('align', 'expected "left", "right" or "center"');
  let negativeStyle: NegativeStyle = options.negativeStyle ?? 'minus';
  const checkStyle = (style: string) => {
    if (style !== 'minus' && style !== 'parentheses' && style !== 'red')
      throw new GridConfigError(
        'negativeStyle',
        'expected "minus", "parentheses" or "red"',
      );
  };
  checkStyle(negativeStyle);
  const nullAs = options.nullAs ?? '\u2014';
  const nanText = options.nanText ?? 'NaN';
  const infinityText = options.infinityText ?? '\u221e';
  let locale = options.locale;
  let format = options.numberFormat ?? {};
  let formatter: Intl.NumberFormat;
  const build = (l: string | undefined, f: Intl.NumberFormatOptions) => {
    try {
      return new Intl.NumberFormat(l, f);
    } catch (error) {
      throw new GridConfigError(
        'numberFormat',
        error instanceof Error ? error.message : 'invalid format',
      );
    }
  };
  formatter = build(locale, format);

  const display = (value: unknown): NumberCellDisplay => {
    const p = parse(value);
    if (p === 'empty')
      return { kind: 'empty', text: nullAs, label: 'empty', negative: false };
    if (p === 'invalid') {
      const text = String(value);
      return { kind: 'invalid', text, label: text, negative: false };
    }
    if (typeof p === 'number' && Number.isNaN(p))
      return { kind: 'nan', text: nanText, label: nanText, negative: false };
    if (typeof p === 'number' && !Number.isFinite(p)) {
      const neg = p < 0;
      const text = neg
        ? negativeStyle === 'parentheses'
          ? `(${infinityText})`
          : `-${infinityText}`
        : infinityText;
      return { kind: 'infinity', text, label: text, negative: neg };
    }
    const negative = p < 0;
    let text = formatter.format(p);
    if (negative && negativeStyle === 'parentheses') {
      const abs = typeof p === 'bigint' ? -p : -p;
      text = `(${formatter.format(abs)})`;
    }
    return { kind: 'number', text, label: text, negative };
  };
  const style = (): Record<string, string> => ({ textAlign: align });
  const compare = (left: unknown, right: unknown): number => {
    const a = parse(left);
    const b = parse(right);
    const an = isNumeric(a);
    const bn = isNumeric(b);
    if (!an || !bn) return an === bn ? 0 : an ? -1 : 1;
    return a < b ? -1 : a > b ? 1 : 0;
  };

  return {
    type: 'number',
    getDisplay: display,
    getAlign: () => align,
    getHeaderAlign: () => align,
    getCellStyle: style,
    compare,
    sort(rows, getValue, direction = 'asc') {
      const sign = direction === 'desc' ? -1 : 1;
      return rows
        .map((row, index) => ({ row, index, value: getValue(row) }))
        .sort((x, y) => {
          const a = isNumeric(parse(x.value));
          const b = isNumeric(parse(y.value));
          if (!a || !b) return a === b ? x.index - y.index : a ? -1 : 1;
          return sign * compare(x.value, y.value) || x.index - y.index;
        })
        .map((entry) => entry.row);
    },
    setLocale(next) {
      formatter = build(next, format);
      locale = next;
    },
    setNumberFormat(next) {
      formatter = build(locale, next);
      format = next;
    },
    setNegativeStyle(next) {
      checkStyle(next);
      negativeStyle = next;
    },
    renderCell(element, value) {
      const shown = display(value);
      Object.assign(element.style, style());
      element.textContent = shown.text;
      if (shown.kind === 'empty') {
        element.dataset.empty = 'true';
        element.style.color = 'var(--war-grid-muted, #6b7280)';
        element.setAttribute('aria-label', 'empty');
        delete element.dataset.negative;
        return;
      }
      delete element.dataset.empty;
      element.removeAttribute('aria-label');
      if (shown.negative) element.dataset.negative = 'true';
      else delete element.dataset.negative;
      element.style.color =
        shown.negative && negativeStyle === 'red'
          ? 'var(--war-grid-negative, #b91c1c)'
          : '';
    },
  };
}
