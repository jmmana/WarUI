import type { SwatchesHost } from './features.js';
import { type WarColorPickerSwatchEntry, type WarColorPickerSwatch, rec, type WarColorPickerSwatchInput, colorKey, cssHex } from './war-color-picker-swatches-internals.js';
import { viewOf } from './war-color-picker-swatches-appearance.js';

/** Swatches of the picker; invalid entries are skipped with one warning each. */
export function swatchList(
  host: SwatchesHost,
  source?: WarColorPickerSwatchEntry[],
  paletteId?: string,
): WarColorPickerSwatch[] {
  const raw =
    source ??
    (rec(host).swatches as WarColorPickerSwatchEntry[] | undefined) ??
    [];
  const out: WarColorPickerSwatch[] = [];
  raw.forEach((entry, i) => {
    const input: WarColorPickerSwatchInput =
      typeof entry === 'string' || !('color' in entry)
        ? { color: entry }
        : entry;
    const parsed = input && host.parseAny(input.color);
    if (!parsed) {
      host.warn(`Invalid swatch color at index ${i} was skipped.`);
      return;
    }
    out.push({
      color: {
        h: parsed.h,
        s: parsed.s,
        v: parsed.v,
        a: parsed.a ?? 1,
      },
      label: input.label,
      id: input.id,
      index: out.length,
      paletteId,
    });
  });
  return out;
}


/** Index of the selected swatch: the first one whose colour equals the value. */
export function selectedIndex(
  host: SwatchesHost,
  list: WarColorPickerSwatch[],
): number {
  const key = colorKey(host.color);
  return list.findIndex((s) => colorKey(s.color) === key);
}


export function select(
  host: SwatchesHost,
  swatch: WarColorPickerSwatch,
  source = 'preset',
): void {
  if (host.disabled || host.readonly) return;
  host.setColor(swatch.color);
  host.event('swatchSelect', {
    color: cssHex(swatch.color),
    index: swatch.index,
    source,
    paletteId: swatch.paletteId,
    label: swatch.label,
  });
}


export const isRtl = (host: SwatchesHost) =>
  host.ownerDocument.defaultView?.getComputedStyle(host).direction === 'rtl';


/** Next focus index for a key, or undefined when the key is not a grid key. */
export function nextIndex(
  key: string,
  ctrl: boolean,
  at: number,
  count: number,
  cols: number,
  wrap: string,
  rtl: boolean,
): number | undefined {
  if (count === 0) return undefined;
  const row = Math.floor(at / cols);
  const rowStart = row * cols;
  const rowEnd = Math.min(count - 1, rowStart + cols - 1);
  const dir = rtl ? -1 : 1;
  const step = (delta: number) => {
    const to = at + delta;
    if (to >= 0 && to < count) {
      if (wrap === 'row' && (delta === 1 || delta === -1)) {
        if (to < rowStart) return rowEnd;
        if (to > rowEnd) return rowStart;
      }
      return to;
    }
    if (wrap === 'all') return (to + count) % count;
    return at;
  };
  switch (key) {
    case 'ArrowRight':
      return step(dir);
    case 'ArrowLeft':
      return step(-dir);
    case 'ArrowDown': {
      const to = at + cols;
      if (to < count) return to;
      // A partial last row: moving down from above a missing cell goes to the last swatch.
      return row < Math.floor((count - 1) / cols) ? count - 1 : step(cols);
    }
    case 'ArrowUp':
      return step(-cols);
    case 'Home':
      return ctrl ? 0 : rowStart;
    case 'End':
      return ctrl ? count - 1 : rowEnd;
    default:
      return undefined;
  }
}


export function focusSwatch(host: SwatchesHost, index: number): void {
  viewOf(host).focus = index;
  host.requestUpdate();
  void host.updateComplete.then(() =>
    host.shadowRoot
      ?.querySelector<HTMLElement>(`.sw[data-i="${index}"]`)
      ?.focus(),
  );
}
