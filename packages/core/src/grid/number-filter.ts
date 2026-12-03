export const numberFilterOperators = [
  'equals',
  'notEquals',
  'lessThan',
  'lessThanOrEqual',
  'greaterThan',
  'greaterThanOrEqual',
  'inRange',
] as const;
export type NumberFilterOperator = (typeof numberFilterOperators)[number];

/** Which ends of an inRange filter match their boundary value. */
export type InRangeInclusive = 'both' | 'from' | 'to' | 'neither';

export interface NumberFilterParams {
  /** Operators offered in the menu. Defaults to all seven. An empty list warns and falls back to all. */
  readonly operators?: readonly NumberFilterOperator[];
  /** Initial operator. Defaults to the first available operator. */
  readonly defaultOperator?: NumberFilterOperator;
  /** Boundary handling for inRange. Defaults to 'both'. */
  readonly inRangeInclusive?: InRangeInclusive;
  /** BCP 47 locale used to parse typed text. Defaults to 'en-US'. */
  readonly locale?: string;
  /** Replaces locale parsing for typed text and for string cell values. Return undefined or NaN when unparseable. */
  readonly numberParser?: (text: string) => number | undefined;
  /** Each typed character must match this pattern, otherwise the input is unparseable. */
  readonly allowedCharPattern?: RegExp;
  /** Equality tolerance for equals and notEquals. Defaults to 0 (exact). */
  readonly epsilon?: number;
}

/** The active filter of a number column. `valueTo` is only present for inRange. */
export interface NumberFilterModel {
  readonly type: 'number';
  readonly operator: NumberFilterOperator;
  readonly value: number;
  readonly valueTo?: number;
}

const decimalPattern = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;

/** Builds a parser for the decimal and grouping separators of a locale. */
export function createNumberParser(
  locale: string,
  allowedCharPattern?: RegExp,
): (text: string) => number | undefined {
  let group = ',';
  let decimal = '.';
  try {
    for (const part of new Intl.NumberFormat(locale).formatToParts(-12345.6)) {
      if (part.type === 'group') group = part.value;
      if (part.type === 'decimal') decimal = part.value;
    }
  } catch {
    // Unknown locale: keep the en-US separators.
  }
  const charTest = allowedCharPattern
    ? new RegExp(allowedCharPattern.source, allowedCharPattern.flags.replace(/[gy]/g, ''))
    : undefined;
  const spaceGroup = /^\s$/u.test(group);
  return (text) => {
    const trimmed = text.trim();
    if (!trimmed) return undefined;
    if (charTest)
      for (const char of trimmed) if (!charTest.test(char)) return undefined;
    let normal = trimmed.replace(/−/g, '-');
    normal = spaceGroup
      ? normal.replace(/\s/gu, '')
      : normal.split(group).join('');
    if (decimal !== '.') {
      if (normal.includes('.')) return undefined;
      normal = normal.split(decimal).join('.');
    }
    if (!decimalPattern.test(normal)) return undefined;
    const value = Number(normal);
    return Number.isNaN(value) ? undefined : value;
  };
}

const close = (a: number, b: number, epsilon: number): boolean =>
  a === b || Math.abs(a - b) <= epsilon;

/** Numeric comparison. NaN never matches, infinities compare mathematically and -0 equals 0. */
export function matchNumber(
  model: NumberFilterModel,
  cell: number,
  inclusive: InRangeInclusive = 'both',
  epsilon = 0,
): boolean {
  if (Number.isNaN(cell)) return false;
  const { value } = model;
  switch (model.operator) {
    case 'equals':
      return close(cell, value, epsilon);
    case 'notEquals':
      return !close(cell, value, epsilon);
    case 'lessThan':
      return cell < value;
    case 'lessThanOrEqual':
      return cell <= value;
    case 'greaterThan':
      return cell > value;
    case 'greaterThanOrEqual':
      return cell >= value;
    case 'inRange': {
      const to = model.valueTo ?? value;
      const fromOk =
        inclusive === 'both' || inclusive === 'from'
          ? cell >= value
          : cell > value;
      const toOk =
        inclusive === 'both' || inclusive === 'to' ? cell <= to : cell < to;
      return fromOk && toOk;
    }
  }
}
