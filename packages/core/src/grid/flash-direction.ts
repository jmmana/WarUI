import type { FlashChange, FlashDirection } from './cell-flash.js';

export interface FlashClassParams {
  readonly rowId: string;
  readonly columnId: string;
  readonly previousValue: unknown;
  readonly value: unknown;
  readonly direction: FlashDirection;
}

export interface FlashStylerOptions {
  /** Flash rises and falls differently. Defaults to true. */
  readonly flashDirection?: boolean;
  /** Add an arrow glyph with hidden 'increased' or 'decreased' text. Defaults to false. */
  readonly showChangeIndicator?: boolean;
  /** Custom classes. A non-empty result replaces the default highlight. */
  readonly flashClassRules?: (
    params: FlashClassParams,
  ) => string | readonly string[] | undefined | null | false;
  /** Parses a value to a number, or NaN. Defaults to a locale-aware parser. */
  readonly parseNumber?: (value: unknown) => number;
  /** Locale used to read numbers such as '1.234,5'. Defaults to 'en'. */
  readonly locale?: string;
  readonly labels?: {
    readonly increased?: string;
    readonly decreased?: string;
  };
}

/** Reads numbers and numeric strings written in a locale. Anything else is NaN. */
export function createFlashNumberParser(
  locale = 'en',
): (value: unknown) => number {
  let group = ',';
  let decimal = '.';
  try {
    const parts = new Intl.NumberFormat(locale).formatToParts(1234567.5);
    group = parts.find((p) => p.type === 'group')?.value ?? '';
    decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';
  } catch {
    /* keep English separators */
  }
  const space = /[\s  ]/g;
  return (value) => {
    if (typeof value === 'number') return value;
    if (typeof value === 'bigint') return Number(value);
    if (typeof value !== 'string') return NaN;
    let t = value.trim().replace(/^[^\d+\-.,]+|[^\d.,]+$/g, '');
    if (t === '') return NaN;
    if (group && !/\s/.test(group)) t = t.split(group).join('');
    else t = t.replace(space, '');
    if (decimal !== '.') t = t.replace(decimal, '.');
    return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN;
  };
}

/**
 * Direction of a change from numeric old and new values: 'up', 'down' or
 * 'neutral' when either side is not a number (including null to a number).
 * Equal numbers return 'equal', so callers can skip the flash.
 */
export function computeFlashDirection(
  previousValue: unknown,
  value: unknown,
  parseNumber: (value: unknown) => number = createFlashNumberParser(),
): FlashDirection | 'equal' {
  const a = parseNumber(previousValue);
  const b = parseNumber(value);
  if (Number.isNaN(a) || Number.isNaN(b)) return 'neutral';
  if (a === b) return 'equal';
  return b > a ? 'up' : 'down';
}

/** Builds the `style` hook of `createCellFlasher`. */
export function createFlashStyler(options: FlashStylerOptions = {}) {
  const parse = options.parseNumber ?? createFlashNumberParser(options.locale);
  const directional = options.flashDirection !== false;
  const increased = options.labels?.increased ?? 'increased';
  const decreased = options.labels?.decreased ?? 'decreased';
  return (change: FlashChange) => {
    const found = directional
      ? computeFlashDirection(change.previousValue, change.value, parse)
      : 'neutral';
    if (found === 'equal' && directional) {
      // Equal after parsing, but the raw values differ (for example '1.0' and '1').
      return { direction: 'neutral' as const, suppress: true };
    }
    const direction: FlashDirection = found === 'equal' ? 'neutral' : found;
    const rule = options.flashClassRules?.({
      rowId: change.rowId,
      columnId: change.columnId,
      previousValue: change.previousValue,
      value: change.value,
      direction,
    });
    const classes = (Array.isArray(rule) ? rule : rule ? [rule] : []).filter(
      (c): c is string => typeof c === 'string' && c !== '',
    );
    const indicator =
      options.showChangeIndicator && direction !== 'neutral'
        ? direction === 'up'
          ? { glyph: '▲', text: increased }
          : { glyph: '▼', text: decreased }
        : undefined;
    return {
      direction,
      ...(classes.length ? { classes } : {}),
      ...(indicator ? { indicator } : {}),
    };
  };
}
