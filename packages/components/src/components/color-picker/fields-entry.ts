/** Pure parsing and display helpers for the numeric fields of the picker. */
export type WarColorPickerEntryReason =
  | 'empty'
  | 'not-a-number'
  | 'unit-mismatch'
  | 'out-of-range'
  | 'invalid-hex'
  | 'custom'
  | 'unsupported'
  | 'validate-error';
export type WarColorPickerFieldUnit =
  'number' | 'percent' | 'deg' | 'rad' | 'grad' | 'turn';
export type WarColorPickerFieldKind = 'byte' | 'percent' | 'angle' | 'unit';
export interface WarColorPickerEntryContext {
  kind: WarColorPickerFieldKind;
  /** Unit of the text without a suffix. */
  unit: WarColorPickerFieldUnit;
  allowSuffix: boolean;
  outOfRange: 'clamp' | 'reject';
  wrap: boolean;
  /** Decimal separator of the locale; other separators are rejected. */
  decimal?: string;
}
export interface WarColorPickerEntryResult {
  /** Value in the internal unit: 0-255, 0-100, degrees or 0-1. */
  value?: number;
  reason?: WarColorPickerEntryReason;
  clamped?: { from: number; to: number };
  /** Unit that the typed suffix selected, when it was given. */
  typedUnit?: WarColorPickerFieldUnit;
}
export const INTERNAL_MAX = { byte: 255, percent: 100, angle: 360, unit: 1 };
const SUFFIX: Record<string, WarColorPickerFieldUnit> = {
  '%': 'percent',
  deg: 'deg',
  rad: 'rad',
  grad: 'grad',
  turn: 'turn',
};
const NUMBER = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*([a-z%]*)$/i;
/** Digits in the Arabic-Indic and Persian blocks become ASCII digits. */
export const asciiDigits = (text: string) =>
  text.replace(/[٠-٩۰-۹]/g, (c) => {
    const code = c.charCodeAt(0);
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
const ANGLE_TO_DEG = { deg: 1, rad: 180 / Math.PI, grad: 0.9, turn: 360 };

export function toInternal(
  n: number,
  kind: WarColorPickerFieldKind,
  unit: WarColorPickerFieldUnit,
): number {
  if (kind === 'angle')
    return n * (ANGLE_TO_DEG[unit as keyof typeof ANGLE_TO_DEG] ?? 1);
  if (kind === 'byte' && unit === 'percent') return (n * 255) / 100;
  if (kind === 'unit' && unit === 'percent') return n / 100;
  return n;
}
export function toDisplay(
  value: number,
  kind: WarColorPickerFieldKind,
  unit: WarColorPickerFieldUnit,
): number {
  if (kind === 'angle')
    return value / (ANGLE_TO_DEG[unit as keyof typeof ANGLE_TO_DEG] ?? 1);
  if (kind === 'byte' && unit === 'percent') return (value * 100) / 255;
  if (kind === 'unit' && unit === 'percent') return value * 100;
  return value;
}
const allowed = (
  kind: WarColorPickerFieldKind,
  unit: WarColorPickerFieldUnit,
) =>
  kind === 'angle'
    ? unit === 'deg' || unit === 'rad' || unit === 'grad' || unit === 'turn'
    : unit === 'percent';

/** Parses the text of a numeric field into the internal unit and applies the range rule. */
export function parseEntry(
  text: string,
  ctx: WarColorPickerEntryContext,
): WarColorPickerEntryResult {
  let clean = asciiDigits(text.trim());
  if (clean === '') return { reason: 'empty' };
  if (ctx.decimal && ctx.decimal !== '.') {
    if (clean.includes('.')) return { reason: 'not-a-number' };
    clean = clean.replace(ctx.decimal, '.');
  }
  const match = NUMBER.exec(clean);
  if (!match) return { reason: 'not-a-number' };
  const n = Number(match[1]);
  if (!Number.isFinite(n)) return { reason: 'not-a-number' };
  let unit = ctx.unit,
    typedUnit: WarColorPickerFieldUnit | undefined;
  if (match[2]) {
    if (!ctx.allowSuffix) return { reason: 'not-a-number' };
    typedUnit = SUFFIX[match[2].toLowerCase()];
    if (!typedUnit || !allowed(ctx.kind, typedUnit))
      return { reason: 'unit-mismatch' };
    unit = typedUnit;
  }
  let value = toInternal(n, ctx.kind, unit);
  // Half-up rounding when a percentage becomes a whole 8-bit channel.
  if (ctx.kind === 'byte' && typedUnit === 'percent') value = Math.round(value);
  const max = INTERNAL_MAX[ctx.kind];
  if (ctx.wrap && ctx.kind === 'angle')
    return { value: ((value % max) + max) % max, typedUnit };
  if (value < 0 || value > max) {
    if (ctx.outOfRange === 'reject') return { reason: 'out-of-range' };
    const to = Math.min(max, Math.max(0, value));
    return { value: to, clamped: { from: value, to }, typedUnit };
  }
  return { value, typedUnit };
}
/** Default step of a field in its display unit. */
export const unitStep = (
  kind: WarColorPickerFieldKind,
  unit: WarColorPickerFieldUnit,
) =>
  kind === 'unit'
    ? unit === 'percent'
      ? 1
      : 0.01
    : unit === 'rad' || unit === 'turn'
      ? 0.01
      : 1;
export const roundTo = (n: number, digits = 2) => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};
export const DEFAULT_MESSAGES: Record<WarColorPickerEntryReason, string> = {
  empty: 'Enter a value.',
  'not-a-number': 'Enter a number.',
  'unit-mismatch': 'This unit is not valid for this field.',
  'out-of-range': 'The value is outside the allowed range.',
  'invalid-hex': 'Enter a valid hex color.',
  custom: 'This value is not allowed.',
  unsupported: 'This color format is not supported.',
  'validate-error': 'This value could not be validated.',
};

const TOKEN = /\s*(\d+\.?\d*|\.\d+|[-+*/()])/y;
/**
 * Evaluates +, -, *, / and parentheses with a small recursive-descent parser.
 * Never uses eval. Returns undefined for anything else, for expressions longer
 * than 64 characters and for parentheses nested deeper than 10 levels.
 */
export function evalExpression(text: string): number | undefined {
  if (text.length > 64) return undefined;
  const tokens: string[] = [];
  TOKEN.lastIndex = 0;
  let end = 0;
  for (let m = TOKEN.exec(text); m; m = TOKEN.exec(text)) {
    tokens.push(m[1]!);
    end = TOKEN.lastIndex;
  }
  if (text.slice(end).trim() !== '' || tokens.length === 0) return undefined;
  let i = 0,
    depth = 0;
  const factor = (): number => {
    const t = tokens[i++];
    if (t === undefined) return NaN;
    if (t === '-') return -factor();
    if (t === '+') return factor();
    if (t === '(') {
      if (++depth > 10) return NaN;
      const v = sum();
      depth--;
      return tokens[i++] === ')' ? v : NaN;
    }
    return /^[\d.]/.test(t) ? Number(t) : NaN;
  };
  const product = (): number => {
    let v = factor();
    while (tokens[i] === '*' || tokens[i] === '/')
      v = tokens[i++] === '*' ? v * factor() : v / factor();
    return v;
  };
  const sum = (): number => {
    let v = product();
    while (tokens[i] === '+' || tokens[i] === '-')
      v = tokens[i++] === '+' ? v + product() : v - product();
    return v;
  };
  const value = sum();
  return i === tokens.length && Number.isFinite(value) ? value : undefined;
}
/**
 * Rewrites a field entry that is an arithmetic expression into a plain number
 * with the typed unit suffix. A leading +, * or / (or a minus followed by a
 * space) works on the current value; a leading minus glued to a number is an
 * absolute negative number.
 */
export function expandExpression(
  text: string,
  current: number,
): { text: string; result: number } | undefined {
  const trimmed = text.trim();
  const m = /^(.*?)\s*([a-z%]*)$/i.exec(trimmed)!;
  let body = m[1]!;
  const suffix = m[2]!;
  if (!/[-+*/()]/.test(body.replace(/^-(?=[\d.])/, '').replace(/e[+-]/gi, 'e')))
    return undefined;
  if (/^[+*/]/.test(body) || /^-\s/.test(body)) body = `${current}${body}`;
  const result = evalExpression(body);
  return result === undefined
    ? undefined
    : { text: `${Math.round(result * 1e6) / 1e6}${suffix}`, result };
}
