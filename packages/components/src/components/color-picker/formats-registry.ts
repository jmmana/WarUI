import { type WarColorPickerColor, normalize, parseColor, type WarColorPickerValue } from './color.js';
import { rgbUnit, fromRgbUnit } from './spaces.js';
import type { FormatHost } from './features.js';
import type { WarColorPickerTextFormat, WarColorPickerFormatOptions } from './formats-types.js';
import { NON_CSS_FORMATS } from './formats-text.js';
import { type WarColorPickerParseResult, parseFormatted } from './formats-parse-function.js';
import { formatColor } from './formats-serialize.js';

/** Components that carry no information for the colour: hue of an achromatic colour. */
export function powerless(
  color: WarColorPickerColor,
  format: WarColorPickerTextFormat,
): string[] {
  const c = normalize(color);
  if (['hsl', 'hsv', 'lch', 'oklch'].includes(format) || format === 'hwb')
    return c.s < 1e-9 || c.v < 1e-9 ? ['h'] : [];
  return [];
}

/** Object form of a colour: space, coordinates, alpha and powerless components. */
export function valueObject(
  color: WarColorPickerColor,
  format: WarColorPickerTextFormat = 'hsv',
) {
  const c = normalize(color);
  return {
    space: 'srgb' as const,
    coords: rgbUnit(c),
    alpha: c.a,
    missing: powerless(c, format),
  };
}

export interface WarColorPickerCustomFormat {
  id: string;
  label: string;
  parse(text: string): WarColorPickerColor | undefined;
  serialize(color: Required<WarColorPickerColor>): string;
  isCss?: boolean;
  priority?: number;
}

export const CUSTOM_FORMATS = new Map<string, WarColorPickerCustomFormat>();

const registered: ((format: WarColorPickerCustomFormat) => void)[] = [];

/** Registers a text format; duplicate ids throw. */
export function registerFormat(def: WarColorPickerCustomFormat): void {
  if (CUSTOM_FORMATS.has(def.id) || BUILT_IN.includes(def.id))
    throw new Error(
      `WarColorPicker: format "${def.id}" is already registered.`,
    );
  CUSTOM_FORMATS.set(def.id, def);
  for (const cb of registered) cb(def);
}

export function unregisterFormat(id: string): boolean {
  return CUSTOM_FORMATS.delete(id);
}

export const onFormatRegistered = (
  cb: (f: WarColorPickerCustomFormat) => void,
) => void registered.push(cb);

const BUILT_IN = [
  'hex',
  'rgb',
  'hsl',
  'hsv',
  'hwb',
  'cmyk',
  'lab',
  'lch',
  'oklab',
  'oklch',
  'name',
  'display-p3',
];

export const isNonCss = (format: string) =>
  NON_CSS_FORMATS.includes(format) ||
  CUSTOM_FORMATS.get(format)?.isCss === false;

function parseCustom(text: string): WarColorPickerColor | undefined {
  const defs = [...CUSTOM_FORMATS.values()].sort(
    (a, b) => (b.priority ?? 0) - (a.priority ?? 0),
  );
  for (const def of defs) {
    const color = def.parse(text);
    if (color) return normalize(color);
  }
  return undefined;
}

export const gamutState = new WeakMap<object, boolean>();

function trackGamut(
  h: FormatHost,
  o: WarColorPickerFormatOptions,
  r: WarColorPickerParseResult | undefined,
): void {
  if (!r) return;
  const out = r.meta.clamped.includes('gamut');
  if ((gamutState.get(h) ?? false) === out) return;
  gamutState.set(h, out);
  const detail = { outOfGamut: out, distance: r.meta.gamutDistance ?? 0 };
  h.event('gamutChange', detail);
  o.onGamutChange?.(detail);
  h.requestUpdate();
}

/** Parses a value of any supported kind: text, HSV object, coordinate object or custom serialized data. */
export function parseValue(
  h: FormatHost,
  value: unknown,
): WarColorPickerColor | undefined {
  if (value === null || value === undefined) return undefined;
  const o = h.formatOptions;
  let input = value;
  if (o.valueType === 'custom' && o.deserialize) {
    try {
      input = o.deserialize(value);
    } catch (error) {
      o.onError?.(error);
      h.event('error', { error });
      return undefined;
    }
  }
  if (typeof input === 'string') {
    const r = parseFormatted(input, o);
    trackGamut(h, o, r);
    return r?.color ?? parseCustom(input);
  }
  const obj = input as { coords?: number[]; alpha?: number } | undefined;
  if (obj?.coords && obj.coords.length === 3)
    return fromRgbUnit(obj.coords, obj.alpha ?? 1);
  return parseColor(input as WarColorPickerValue);
}

export function getValue(h: FormatHost): unknown {
  const state = h as unknown as { empty?: boolean; emptyValue?: unknown };
  if (state.empty) return state.emptyValue === '' ? '' : null;
  const o = h.formatOptions;
  const color = h.getColor();
  if (o.valueType === 'object') return valueObject(color, h.format);
  if (o.valueType === 'custom' && o.serialize) return o.serialize(color);
  return formatColor(color, h.format, o);
}
