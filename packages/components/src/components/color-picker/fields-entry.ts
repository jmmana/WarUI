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
  const clean = asciiDigits(text.trim());
  if (clean === '') return { reason: 'empty' };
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
) => (kind === 'unit' || unit === 'rad' || unit === 'turn' ? 0.01 : 1);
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
