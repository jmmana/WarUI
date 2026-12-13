import { html, type TemplateResult } from 'lit';
import { WarColorPicker } from './war-color-picker.js';
import { channels, type WarColorPickerColor } from './color.js';
import { features, type SwatchesHost } from './features.js';

export interface WarColorPickerSwatchInput {
  color: string | WarColorPickerColor;
  label?: string;
  id?: string;
}
export type WarColorPickerSwatchEntry =
  string | WarColorPickerColor | WarColorPickerSwatchInput;
export interface WarColorPickerSwatch {
  color: Required<WarColorPickerColor>;
  label?: string;
  id?: string;
  index: number;
  paletteId?: string;
}

const CSS = `.swatches{display:grid;gap:var(--war-swatch-gap,4px);grid-template-columns:repeat(var(--cols,8),var(--war-swatch-size,24px))}
.sw{box-sizing:border-box;inline-size:var(--war-swatch-size,24px);block-size:var(--war-swatch-size,24px);padding:0;border:1px solid var(--war-color-border,currentColor);border-radius:var(--war-swatch-radius,4px);background:var(--sw);cursor:pointer}
.sw[aria-checked=true]{outline:2px solid var(--war-color-focus,currentColor);outline-offset:1px}
.sw:focus-visible{outline:2px solid var(--war-color-focus,currentColor);outline-offset:2px}`;

type Rec = Record<string, unknown>;
const rec = (host: SwatchesHost) => host as unknown as Rec;
const num = (host: SwatchesHost, name: string, fallback: number) => {
  const v = rec(host)[name];
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
};

const hex2 = (n: number) => n.toString(16).padStart(2, '0');
/** CSS hex colour (with alpha digits when below one) for painting a swatch. */
export function cssHex(color: Required<WarColorPickerColor>): string {
  const [r, g, b] = channels(color) as [number, number, number];
  const a = Math.round(color.a * 255);
  return `#${hex2(r)}${hex2(g)}${hex2(b)}${a < 255 ? hex2(a) : ''}`;
}
/** Format-insensitive identity of a colour: 8-bit channels and rounded alpha. */
export const colorKey = (color: Required<WarColorPickerColor>): string =>
  `${channels(color).join(',')},${Math.round(color.a * 100)}`;

/** Swatches of the picker; invalid entries are skipped with one warning each. */
export function swatchList(host: SwatchesHost): WarColorPickerSwatch[] {
  const raw =
    (rec(host).swatches as WarColorPickerSwatchEntry[] | undefined) ?? [];
  const out: WarColorPickerSwatch[] = [];
  raw.forEach((entry, i) => {
    const input: WarColorPickerSwatchInput =
      typeof entry === 'string' || !('color' in entry)
        ? { color: entry as string | WarColorPickerColor }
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
    });
  });
  return out;
}

interface State {
  focus: number | undefined;
}
const states = new WeakMap<SwatchesHost, State>();
const stateOf = (host: SwatchesHost) => {
  let s = states.get(host);
  if (!s) states.set(host, (s = { focus: undefined }));
  return s;
};

/** Index of the selected swatch: the first one whose colour equals the value. */
export function selectedIndex(
  host: SwatchesHost,
  list: WarColorPickerSwatch[],
): number {
  const key = colorKey(host.color);
  return list.findIndex((s) => colorKey(s.color) === key);
}

function select(host: SwatchesHost, swatch: WarColorPickerSwatch): void {
  if (host.disabled || host.readonly) return;
  host.setColor(swatch.color);
  host.event('swatchSelect', {
    color: cssHex(swatch.color),
    index: swatch.index,
    source: 'preset',
    paletteId: swatch.paletteId,
    label: swatch.label,
  });
}

const isRtl = (host: SwatchesHost) =>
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

function focusSwatch(host: SwatchesHost, index: number): void {
  stateOf(host).focus = index;
  host.requestUpdate();
  void host.updateComplete.then(() =>
    host.shadowRoot
      ?.querySelector<HTMLElement>(`.sw[data-i="${index}"]`)
      ?.focus(),
  );
}

function render(host: SwatchesHost): TemplateResult | undefined {
  const list = swatchList(host);
  if (list.length === 0) return undefined;
  const cols = Math.max(1, Math.trunc(num(host, 'swatchColumns', 8)));
  const picked = selectedIndex(host, list);
  const state = stateOf(host);
  const tab = state.focus ?? (picked >= 0 ? picked : 0);
  const wrap = String(rec(host).keyboardWrap ?? 'none');
  return html`<section data-panel="swatches" aria-label="Swatches">
    <style>
      ${CSS}.swatches{--cols:${cols}}${list.map((sw, i) => `.sw[data-i="${i}"]{--sw:${cssHex(sw.color)}}`).join('')}
    </style>
    <div
      class="swatches"
      role="radiogroup"
      aria-label="Preset colors"
      @focusout=${(e: FocusEvent) => {
        if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node))
          state.focus = undefined;
      }}
    >
      ${list.map(
        (sw, i) =>
          html`<button
            type="button"
            class="sw"
            role="radio"
            data-i=${i}
            aria-checked=${i === picked ? 'true' : 'false'}
            aria-label=${sw.label ?? cssHex(sw.color)}
            tabindex=${i === tab ? '0' : '-1'}
            ?disabled=${host.disabled}
            @click=${() => select(host, sw)}
            @focus=${() => {
              if (state.focus !== i) {
                state.focus = i;
                host.event('focusedSwatchChange', { index: i });
              }
            }}
            @keydown=${(e: KeyboardEvent) => {
              const to = nextIndex(
                e.key,
                e.ctrlKey || e.metaKey,
                i,
                list.length,
                cols,
                wrap,
                isRtl(host),
              );
              if (to === undefined) return;
              e.preventDefault();
              if (to !== i) focusSwatch(host, to);
            }}
          ></button>`,
      )}
    </div>
  </section>`;
}

for (const [name, type] of [
  ['swatchColumns', Number],
  ['keyboardWrap', String],
  ['swatchOnly', Boolean],
] as const)
  WarColorPicker.createProperty(name, {
    type,
    attribute: name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
  });
for (const name of ['swatches'])
  WarColorPicker.createProperty(name, { attribute: false });
Object.defineProperty(WarColorPicker.prototype, 'focusSwatch', {
  value(this: SwatchesHost, index: number) {
    const list = swatchList(this);
    if (list.length)
      focusSwatch(this, Math.min(list.length - 1, Math.max(0, index)));
  },
});

features.swatches = { render };
