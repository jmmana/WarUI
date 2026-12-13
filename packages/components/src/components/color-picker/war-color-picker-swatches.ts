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

const CSS = `.gh{margin:8px 0 4px;font-size:12px;font-weight:600;background:none;border:0;padding:0;color:inherit}
.tabs{display:flex;gap:4px;overflow-x:auto}
.swatches{display:grid;gap:var(--war-swatch-gap,4px);grid-template-columns:repeat(var(--cols,8),var(--war-swatch-size,24px))}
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

export interface WarColorPickerPalette {
  id: string;
  name: string;
  swatches: WarColorPickerSwatchEntry[];
}
interface Section {
  id: string | undefined;
  name: string | undefined;
  items: (WarColorPickerSwatch | 'none')[];
}
/** Sections in order: the plain swatches, then each named palette (empty ones are hidden). */
function sectionsOf(host: SwatchesHost): Section[] {
  const out: Section[] = [];
  const plain = swatchList(host);
  if (plain.length) out.push({ id: undefined, name: undefined, items: plain });
  const seen = new Set<string>();
  for (const p of (rec(host).palettes as WarColorPickerPalette[] | undefined) ??
    []) {
    if (seen.has(p.id)) host.warn(`Duplicate palette id: ${p.id}`);
    seen.add(p.id);
    const items = swatchList(host, p.swatches, p.id);
    if (items.length) out.push({ id: p.id, name: p.name, items });
  }
  let n = 0;
  for (const sec of out)
    for (const sw of sec.items) if (sw !== 'none') sw.index = n++;
  if (rec(host).showNoColor && out[0]) {
    const end = rec(host).noColorPosition === 'end';
    const last = out[out.length - 1]!;
    if (end) last.items.push('none');
    else out[0].items.unshift('none');
  } else if (rec(host).showNoColor)
    out.push({ id: undefined, name: undefined, items: ['none'] });
  return out;
}
const collapsed = new WeakMap<SwatchesHost, Set<string>>();
const activeTab = new WeakMap<SwatchesHost, string>();

function render(host: SwatchesHost): TemplateResult | undefined {
  const only = Boolean(rec(host).swatchOnly);
  const secs = sectionsOf(host);
  if (secs.length === 0)
    return only ? html`<p role="status">No swatches available.</p>` : undefined;
  const flat = secs.flatMap((s) => s.items);
  const all = flat.filter((x): x is WarColorPickerSwatch => x !== 'none');
  const cols = Math.max(1, Math.trunc(num(host, 'swatchColumns', 8)));
  const noneActive = Boolean(rec(host).showNoColor) && isNoColor(host);
  const preferred = rec(host).selectedPaletteId as string | undefined;
  const key = colorKey(host.color);
  const matches = (sw: WarColorPickerSwatch) => colorKey(sw.color) === key;
  const pickedSw = noneActive
    ? undefined
    : (preferred &&
        all.find((sw) => sw.paletteId === preferred && matches(sw))) ||
      all.find(matches);
  const view = viewOf(host);
  const layout = String(rec(host).paletteLayout ?? 'groups');
  const named = secs.filter((s) => s.id !== undefined);
  const tabbed = layout === 'tabs' && named.length > 0;
  const controlled = rec(host).activePaletteId as string | undefined;
  const wanted =
    controlled ??
    activeTab.get(host) ??
    (rec(host).autoActivateSelectedTab && pickedSw?.paletteId) ??
    undefined;
  const active = named.find((s) => s.id === wanted) ?? named[0];
  const visible = tabbed ? [active!] : secs;
  const none = flat.indexOf('none');
  const tabIndex =
    view.focus ??
    (noneActive && none >= 0
      ? none
      : pickedSw
        ? flat.indexOf(pickedSw)
        : flat.indexOf(visible[0]!.items[0]!));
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
    flat
      .map((sw, i) =>
        sw === 'none'
          ? ''
          : `.sw[data-i="${i}"]{--sw:${cssHex(sw.color)};--ind:${indicatorColor(sw.color, pair, (t) => host.parseAny(t))}}`,
      )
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
  const grid = (sec: Section) => {
    const base = flat.indexOf(sec.items[0]!);
    return html`<div
      class="swatches"
      role="radiogroup"
      aria-label=${sec.name ?? 'Preset colors'}
      @focusout=${(e: FocusEvent) => {
        if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node))
          view.focus = undefined;
        hide();
      }}
    >
      ${sec.items.map((entry, local) => {
        const i = base + local;
        const isNone = entry === 'none';
        const sw = isNone ? undefined : entry;
        const name = isNone
          ? shown(rec(host).noColorLabel, 'No color')
          : nameOf(host, sw!);
        const text = isNone ? name : tipOf(host, sw!);
        const checked = isNone ? noneActive : sw === pickedSw;
        return html`<button
          type="button"
          class=${`sw${isNone ? ' none' : ''}`}
          role="radio"
          data-i=${i}
          data-a=${sw && sw.color.a < 1 && rec(host).showCheckerboard !== false ? '' : nothing}
          aria-checked=${checked ? 'true' : 'false'}
          aria-label=${name}
          aria-describedby=${tips && view.tip === i && text !== name ? `${host.panelId}-tip` : nothing}
          tabindex=${i === tabIndex ? '0' : '-1'}
          ?disabled=${host.disabled}
          @click=${() => (isNone ? selectNone(host) : select(host, sw!))}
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
              local,
              sec.items.length,
              cols,
              wrap,
              isRtl(host),
            );
            if (to === undefined) return;
            e.preventDefault();
            if (to !== local) focusSwatch(host, base + to);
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
    </div>`;
  };
  const closed = collapsed.get(host) ?? new Set<string>();
  const group = (sec: Section) => {
    if (sec.id === undefined || !sec.name) return grid(sec);
    const open = !closed.has(sec.id);
    const id = `${host.panelId}-g-${sec.id}`;
    return html`<div class="group" role="group" aria-labelledby=${id}>
      ${
        rec(host).collapsibleGroups
          ? html`<button
              type="button"
              id=${id}
              class="gh"
              aria-expanded=${open ? 'true' : 'false'}
              aria-controls=${`${id}-body`}
              @click=${() => {
                const set = collapsed.get(host) ?? new Set<string>();
                if (set.has(sec.id!)) set.delete(sec.id!);
                else set.add(sec.id!);
                collapsed.set(host, set);
                host.requestUpdate();
              }}
            >
              ${sec.name}
            </button>`
          : html`<h4 id=${id} class="gh">${sec.name}</h4>`
      }
      <div id=${`${id}-body`} ?hidden=${!open}>${grid(sec)}</div>
    </div>`;
  };
  const tabs = () =>
    named.length < 2
      ? nothing
      : html`<div role="tablist" aria-label="Palettes" class="tabs">
          ${named.map(
            (sec) =>
              html`<button
                type="button"
                role="tab"
                data-tab=${sec.id!}
                aria-selected=${sec === active ? 'true' : 'false'}
                tabindex=${sec === active ? '0' : '-1'}
                @click=${() => switchTab(host, sec.id!)}
                @keydown=${(e: KeyboardEvent) => {
                  const at = named.indexOf(sec);
                  const to =
                    e.key === 'ArrowRight'
                      ? (at + 1) % named.length
                      : e.key === 'ArrowLeft'
                        ? (at + named.length - 1) % named.length
                        : e.key === 'Home'
                          ? 0
                          : e.key === 'End'
                            ? named.length - 1
                            : -1;
                  if (to < 0) return;
                  e.preventDefault();
                  switchTab(host, named[to]!.id!);
                  void host.updateComplete.then(() =>
                    host.shadowRoot
                      ?.querySelector<HTMLElement>(
                        `[data-tab="${named[to]!.id}"]`,
                      )
                      ?.focus(),
                  );
                }}
              >
                ${sec.name}
              </button>`,
          )}
        </div>`;
  return html`<section data-panel="swatches" aria-label="Swatches">
    <style>
      ${css}
    </style>
    ${tabbed ? tabs() : nothing}
    ${
      tabbed
        ? html`<div role="tabpanel" aria-label=${active!.name!}>
            ${grid(active!)}
          </div>`
        : visible.map(group)
    }
  </section>`;
}
function switchTab(host: SwatchesHost, id: string): void {
  if (rec(host).activePaletteId === undefined) activeTab.set(host, id);
  host.event('activePaletteChange', { id });
  host.requestUpdate();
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
  ['paletteLayout', String],
  ['collapsibleGroups', Boolean],
  ['activePaletteId', String],
  ['autoActivateSelectedTab', Boolean],
  ['selectedPaletteId', String],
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
  'palettes',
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
