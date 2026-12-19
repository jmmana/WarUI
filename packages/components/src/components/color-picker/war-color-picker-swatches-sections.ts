import type { SwatchesHost } from './features.js';
import { type WarColorPickerPalette, type Section, shown } from './war-color-picker-swatches-appearance.js';
import { scaleCells, resolveTokens } from './war-color-picker-swatches-tokens.js';
import { swatchList } from './war-color-picker-swatches-select.js';
import { rec } from './war-color-picker-swatches-internals.js';
import { recentsOf } from './war-color-picker-swatches-recents.js';
import { customsOf } from './war-color-picker-swatches-custom.js';

/** Builds the section of one palette, or undefined when it has no swatches. */
function buildPaletteSection(
  host: SwatchesHost,
  p: WarColorPickerPalette,
): Section | undefined {
  const cells = scaleCells(host, p);
  const items = cells
    ? swatchList(host, cells.entries, p.id)
    : p.tokens
      ? resolveTokens(host, p)
      : swatchList(host, p.swatches ?? [], p.id);
  if (!items.length) return undefined;
  const matrix =
    cells && rec(host).paletteDisplay === 'matrix'
      ? {
          hues: cells.hues,
          shades: cells.shades,
          byHue: rec(host).matrixOrientation !== 'hues-columns',
        }
      : undefined;
  return {
    id: p.id,
    name: p.name,
    items: matrix ? cells!.layout(items) : items,
    matrix,
  };
}


/** Adds the no-colour entry at the start or end of the sections. */
function placeNoColor(host: SwatchesHost, out: Section[]): void {
  if (rec(host).showNoColor && out[0]) {
    const end = rec(host).noColorPosition === 'end';
    const last = out[out.length - 1]!;
    if (end) last.items.push('none');
    else out[0].items.unshift('none');
  } else if (rec(host).showNoColor)
    out.push({ id: undefined, name: undefined, items: ['none'] });
}


export function sectionsOf(host: SwatchesHost): Section[] {
  const out: Section[] = [];
  const plain = swatchList(host);
  if (plain.length) out.push({ id: undefined, name: undefined, items: plain });
  const seen = new Set<string>();
  for (const p of (rec(host).palettes as WarColorPickerPalette[] | undefined) ??
    []) {
    if (seen.has(p.id)) host.warn(`Duplicate palette id: ${p.id}`);
    seen.add(p.id);
    const section = buildPaletteSection(host, p);
    if (section) out.push(section);
  }
  const recent = recentsOf(host);
  if (rec(host).showRecent && recent.length)
    out.push({
      id: '__recent',
      name: shown(rec(host).recentLabel, 'Recent'),
      items: swatchList(host, recent, undefined),
      source: 'recent',
    });
  const custom = customsOf(host);
  if (rec(host).allowCustomAdd || custom.length)
    out.push({
      id: '__custom',
      name: shown(rec(host).customLabel, 'Custom'),
      items: swatchList(host, custom, undefined),
      source: 'custom',
    });
  let n = 0;
  for (const sec of out)
    for (const sw of sec.items) if (typeof sw === 'object') sw.index = n++;
  placeNoColor(host, out);
  return out;
}
