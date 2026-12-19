import type { SwatchesHost } from './features.js';
import { html } from 'lit';
import { type WarColorPickerSwatch, rec, cssHex } from './war-color-picker-swatches-internals.js';
import { type Section, shown } from './war-color-picker-swatches-appearance.js';

export const searchState = new WeakMap<SwatchesHost, string>();

/** Case-insensitive substring match on label, id, palette and hex (with or without the hash). */
function matchSwatch(
  host: SwatchesHost,
  sw: WarColorPickerSwatch,
  query: string,
): boolean {
  const custom = rec(host).swatchFilter as
    ((s: WarColorPickerSwatch, q: string) => boolean) | undefined;
  if (custom) {
    try {
      return Boolean(custom(sw, query));
    } catch {
      /* fall through to the default match */
    }
  }
  const q = query.trim().toLowerCase().replace(/^#/, '');
  if (!q) return true;
  return [sw.label, sw.id, sw.paletteId, cssHex(sw.color).slice(1)].some((f) =>
    f?.toLowerCase().includes(q),
  );
}

export function filterSections(
  host: SwatchesHost,
  secs: Section[],
  query: string,
): Section[] {
  return secs
    .map((sec) => ({
      ...sec,
      items: sec.items.filter(
        (x) => typeof x !== 'object' || matchSwatch(host, x, query),
      ),
    }))
    .filter((sec) => sec.items.some((x) => typeof x === 'object'));
}

export const searchBox = (host: SwatchesHost, count: number, query: string) =>
  html`<div class="search">
    <input
      type="search"
      data-f="swatch-search"
      aria-label="Search swatches"
      placeholder=${shown(rec(host).swatchSearchPlaceholder, 'Search colors')}
      .value=${query}
      @input=${(e: Event) => {
        const q = (e.target as HTMLInputElement).value;
        searchState.set(host, q);
        host.event('searchChange', { query: q });
        host.requestUpdate();
      }}
    />
    <span class="count" role="status" aria-live="polite"
      >${query ? (count ? `${count} results` : 'No matching swatches') : ''}</span
    >
  </div>`;
