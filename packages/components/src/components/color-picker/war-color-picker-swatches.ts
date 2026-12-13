import { html, nothing, type TemplateResult } from 'lit';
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
.sw{position:relative;inline-size:var(--war-swatch-size,var(--_size));block-size:var(--war-swatch-size,var(--_size));border-radius:var(--war-swatch-radius,var(--_radius))}
.sw::after{content:'';position:absolute;inset:-4px}
.sw[data-a]{background:linear-gradient(var(--sw),var(--sw)),conic-gradient(color-mix(in srgb,currentColor 25%,transparent) 25%,transparent 0 50%,color-mix(in srgb,currentColor 25%,transparent) 0 75%,transparent 0) 0 0/8px 8px}
.sw.none{background:transparent;background-image:linear-gradient(135deg,transparent 46%,currentColor 46% 54%,transparent 54%)}
.mark{color:var(--ind);position:absolute;inset:0;display:grid;place-items:center;font-size:12px;line-height:1}
.tip{position:absolute;inset-block-end:calc(100% + 6px);inset-inline-start:0;z-index:2;max-inline-size:16em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:2px 6px;border-radius:4px;background:var(--war-color-surface,Canvas);color:var(--war-color-text,CanvasText);border:1px solid var(--war-color-border,currentColor);font-size:12px;pointer-events:none}
@media (forced-colors:active){.sw{border-color:CanvasText}}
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
  viewOf(host).focus = index;
  host.requestUpdate();
  void host.updateComplete.then(() =>
    host.shadowRoot
      ?.querySelector<HTMLElement>(`.sw[data-i="${index}"]`)
      ?.focus(),
  );
}

const CHECKER = 229.5;
/** WCAG relative luminance of 8-bit channels. */
const luminance = (rgb: number[]) => {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: number, b: number) =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
/** The member of the pair with the higher contrast against the composited swatch; a tie keeps the first. */
export function indicatorColor(
  color: Required<WarColorPickerColor>,
  pair: readonly [string, string],
  parse: (text: string) => WarColorPickerColor | undefined,
): string {
  const rgb = channels(color).map((v) => v * color.a + CHECKER * (1 - color.a));
  const back = luminance(rgb);
  const score = (text: string) => {
    const c = parse(text);
    return c ? ratio(luminance(channels(c)), back) : 0;
  };
  return score(pair[1]) > score(pair[0]) ? pair[1] : pair[0];
}
const SIZES: Record<string, number> = { sm: 16, md: 24, lg: 32 };
const shown = (e: unknown, fallback: string) =>
  typeof e === 'string' && e !== '' ? e : fallback;

interface View {
  focus: number | undefined;
  tip: number | undefined;
  timer: number | undefined;
}
const views = new WeakMap<SwatchesHost, View>();
const viewOf = (host: SwatchesHost) => {
  let v = views.get(host);
  if (!v)
    views.set(
      host,
      (v = { focus: undefined, tip: undefined, timer: undefined }),
    );
  return v;
};

function nameOf(host: SwatchesHost, sw: WarColorPickerSwatch): string {
  const fn = rec(host).swatchAriaLabel as
    ((s: WarColorPickerSwatch, i: number) => string) | undefined;
  try {
    const custom = fn?.(sw, sw.index);
    if (custom) return custom;
  } catch {
    /* fall back to the default name */
  }
  return sw.label ?? cssHex(sw.color);
}
function tipOf(host: SwatchesHost, sw: WarColorPickerSwatch): string {
  const format = rec(host).swatchTooltipFormat as
    string | ((s: WarColorPickerSwatch, i: number) => string) | undefined;
  if (typeof format === 'function') {
    try {
      const text = format(sw, sw.index);
      if (text) return text;
    } catch {
      /* the default text is used when a formatter throws */
    }
  }
  return format === 'hex' || !sw.label ? cssHex(sw.color) : sw.label;
}

function render(host: SwatchesHost): TemplateResult | undefined {
  const list = swatchList(host);
  const only = Boolean(rec(host).swatchOnly);
  const noColor = Boolean(rec(host).showNoColor);
  if (list.length === 0 && !noColor)
    return only ? html`<p role="status">No swatches available.</p>` : undefined;
  const cols = Math.max(1, Math.trunc(num(host, 'swatchColumns', 8)));
  const noneActive = noColor && isNoColor(host);
  const picked = noneActive ? -1 : selectedIndex(host, list);
  const view = viewOf(host);
  const items: (WarColorPickerSwatch | 'none')[] = [
    ...(noColor && rec(host).noColorPosition !== 'end'
      ? (['none'] as const)
      : []),
    ...list,
    ...(noColor && rec(host).noColorPosition === 'end'
      ? (['none'] as const)
      : []),
  ];
  const at = (sw: WarColorPickerSwatch | 'none') =>
    sw === 'none' ? items.indexOf(sw) : items.indexOf(sw);
  const tabIndex =
    view.focus ??
    (noneActive ? items.indexOf('none') : picked >= 0 ? at(list[picked]!) : 0);
  const wrap = String(rec(host).keyboardWrap ?? 'none');
  let size = SIZES[String(rec(host).swatchSize)] ?? num(host, 'swatchSize', 24);
  if (size < 12) {
    host.warn('swatchSize below 12 was clamped to 12.');
    size = 12;
  }
  const shape = String(rec(host).swatchShape ?? 'rounded');
  const radius = shape === 'circle' ? '50%' : shape === 'square' ? '0' : '4px';
  const pair = (rec(host).indicatorContrastColors as
    [string, string] | undefined) ?? [`#${'0'.repeat(6)}`, `#${'f'.repeat(6)}`];
  const indicator = String(rec(host).selectedIndicator ?? 'check');
  const tips = rec(host).swatchTooltip !== false;
  const delay = num(host, 'swatchTooltipDelay', 300);
  const css =
    CSS +
    `.swatches{--cols:${cols};--_size:${size}px;--_radius:${radius};gap:${num(host, 'swatchGap', 4)}px}` +
    items
      .map((sw, i) => {
        if (sw === 'none') return '';
        const ind = indicatorColor(sw.color, pair, (t) => host.parseAny(t));
        return `.sw[data-i="${i}"]{--sw:${cssHex(sw.color)};--ind:${ind}}`;
      })
      .join('');
  const hide = () => {
    window.clearTimeout(view.timer);
    if (view.tip !== undefined) {
      view.tip = undefined;
      host.requestUpdate();
    }
  };
  const show = (i: number, wait: number) => {
    window.clearTimeout(view.timer);
    const run = () => {
      view.tip = i;
      host.requestUpdate();
    };
    if (wait > 0) view.timer = window.setTimeout(run, wait);
    else run();
  };
  return html`<section data-panel="swatches" aria-label="Swatches">
    <style>
      ${css}
    </style>
    <div
      class="swatches"
      role="radiogroup"
      aria-label="Preset colors"
      @focusout=${(e: FocusEvent) => {
        if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node))
          view.focus = undefined;
        hide();
      }}
    >
      ${items.map((entry, i) => {
        const none = entry === 'none';
        const sw = none ? undefined : entry;
        const name = none
          ? shown(rec(host).noColorLabel, 'No color')
          : nameOf(host, sw!);
        const text = none ? name : tipOf(host, sw!);
        const checked = none ? noneActive : !noneActive && sw!.index === picked;
        return html`<button
          type="button"
          class=${`sw${none ? ' none' : ''}`}
          role="radio"
          data-i=${i}
          data-a=${sw && sw.color.a < 1 && rec(host).showCheckerboard !== false ? '' : nothing}
          aria-checked=${checked ? 'true' : 'false'}
          aria-label=${name}
          aria-describedby=${tips && view.tip === i && text !== name ? `${host.panelId}-tip` : nothing}
          tabindex=${i === tabIndex ? '0' : '-1'}
          ?disabled=${host.disabled}
          @click=${() => (none ? selectNone(host) : select(host, sw!))}
          @pointerenter=${() => tips && show(i, delay)}
          @pointerleave=${hide}
          @pointerdown=${(e: PointerEvent) =>
            tips && e.pointerType === 'touch' && show(i, 500)}
          @pointerup=${(e: PointerEvent) =>
            e.pointerType === 'touch' && window.clearTimeout(view.timer)}
          @focus=${() => {
            if (view.focus !== i) {
              view.focus = i;
              host.event('focusedSwatchChange', { index: i });
            }
            if (tips) show(i, 0);
          }}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === 'Escape' && view.tip !== undefined) {
              e.stopPropagation();
              hide();
              return;
            }
            const to = nextIndex(
              e.key,
              e.ctrlKey || e.metaKey,
              i,
              items.length,
              cols,
              wrap,
              isRtl(host),
            );
            if (to === undefined) return;
            e.preventDefault();
            if (to !== i) focusSwatch(host, to);
          }}
        >
          ${
            checked && indicator !== 'none'
              ? html`<span class="mark" aria-hidden="true"
                  >${indicator === 'check' ? '✓' : ''}</span
                >`
              : nothing
          }
          ${
            tips && view.tip === i
              ? html`<span
                  class="tip"
                  role="tooltip"
                  id=${`${host.panelId}-tip`}
                  >${text}</span
                >`
              : nothing
          }
        </button>`;
      })}
    </div>
  </section>`;
}
const isNoColor = (host: SwatchesHost): boolean => {
  const value = shown(rec(host).noColorValue, 'transparent');
  return value === 'transparent'
    ? host.color.a === 0
    : host.currentValue === value;
};
function selectNone(host: SwatchesHost): void {
  if (host.disabled || host.readonly) return;
  const value = shown(rec(host).noColorValue, 'transparent');
  if (!rec(host).showAlpha)
    host.warn(
      'showNoColor needs showAlpha so a transparent value can be kept.',
    );
  host.setColor(host.parseAny(value) ?? { ...host.color, a: 0 });
  host.event('swatchSelect', {
    color: value,
    index: -1,
    source: 'none',
  });
}

for (const [name, type] of [
  ['swatchColumns', Number],
  ['keyboardWrap', String],
  ['swatchOnly', Boolean],
  ['swatchTooltip', Boolean],
  ['swatchTooltipDelay', Number],
  ['swatchShape', String],
  ['swatchGap', Number],
  ['selectedIndicator', String],
  ['showCheckerboard', Boolean],
  ['showNoColor', Boolean],
  ['noColorValue', String],
  ['noColorLabel', String],
  ['noColorPosition', String],
  ['allowCustomValue', Boolean],
] as const)
  WarColorPicker.createProperty(name, {
    type,
    attribute: name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
  });
for (const name of [
  'swatches',
  'swatchTooltipFormat',
  'swatchAriaLabel',
  'swatchSize',
  'indicatorContrastColors',
])
  WarColorPicker.createProperty(name, { attribute: false });
Object.defineProperty(WarColorPicker.prototype, 'focusSwatch', {
  value(this: SwatchesHost, index: number) {
    const list = swatchList(this);
    if (list.length)
      focusSwatch(this, Math.min(list.length - 1, Math.max(0, index)));
  },
});

features.swatches = { render };
