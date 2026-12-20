import type { WarColorPickerPalette } from './war-color-picker-swatches.js';

export type WarColorPickerImportFormat =
  'material' | 'tailwind' | 'openColor' | 'generic';
export interface WarColorPickerImportWarning {
  /** JSON path of the skipped entry, e.g. $.red.500 */
  path: string;
  reason: 'not-a-color' | 'unsupported' | 'invalid-json';
}
export interface WarColorPickerImportResult {
  palettes: WarColorPickerPalette[];
  warnings: WarColorPickerImportWarning[];
}
const NAMES: Record<WarColorPickerImportFormat, string> = {
  material: 'Material',
  tailwind: 'Tailwind',
  openColor: 'Open Color',
  generic: 'Imported',
};

/** Sorts one top-level entry into the scale, the flat list or a warning. */
function collectEntry(
  hue: string,
  value: unknown,
  isColor: (value: string) => boolean,
  sinks: {
    scale: Record<string, Record<string, string>>;
    flat: string[];
    warnings: WarColorPickerImportWarning[];
  },
): void {
  const { scale, flat, warnings } = sinks;
  const path = `$.${hue}`;
  if (typeof value === 'string') {
    if (isColor(value)) flat.push(value);
    else warnings.push({ path, reason: 'not-a-color' });
  } else if (value && typeof value === 'object') {
    const shades = Array.isArray(value)
      ? value.map((v, i) => [String(i), v] as const)
      : Object.entries(value as Record<string, unknown>);
    for (const [shade, color] of shades) {
      if (typeof color === 'string' && isColor(color))
        (scale[hue] ??= {})[shade] = color;
      else
        warnings.push({
          path: `${path}.${shade}`,
          reason: typeof color === 'string' ? 'not-a-color' : 'unsupported',
        });
    }
  } else warnings.push({ path, reason: 'unsupported' });
}

/**
 * Converts user-supplied palette data into palettes. Pure and deterministic:
 * it never reads the network or any global, and it bundles no palette values.
 * Nested shade objects (material, tailwind) and shade arrays (openColor) become
 * scale palettes; plain colour entries become one flat palette.
 */
export function importPalette(
  data: unknown,
  format: WarColorPickerImportFormat,
  isColor: (value: string) => boolean,
): WarColorPickerImportResult {
  const warnings: WarColorPickerImportWarning[] = [];
  let input = data;
  if (typeof data === 'string') {
    try {
      input = JSON.parse(data);
    } catch {
      return {
        palettes: [],
        warnings: [{ path: '$', reason: 'invalid-json' }],
      };
    }
  }
  if (!input || typeof input !== 'object')
    return { palettes: [], warnings: [{ path: '$', reason: 'unsupported' }] };
  const scale: Record<string, Record<string, string>> = {};
  const flat: string[] = [];
  const entries = Array.isArray(input)
    ? input.map((v, i) => [String(i), v] as const)
    : Object.entries(input as Record<string, unknown>);
  for (const [hue, value] of entries)
    collectEntry(hue, value, isColor, { scale, flat, warnings });
  const palettes: WarColorPickerPalette[] = [];
  if (Object.keys(scale).length)
    palettes.push({ id: format, name: NAMES[format], scale });
  if (flat.length)
    palettes.push({
      id: `${format}-flat`,
      name: `${NAMES[format]} colors`,
      swatches: flat,
    });
  return { palettes, warnings };
}
