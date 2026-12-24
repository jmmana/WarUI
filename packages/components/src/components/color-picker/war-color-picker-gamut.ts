import { renderStyleElement } from '../../base/style-element.js';
import { html, nothing, type TemplateResult } from 'lit';
import { WarColorPicker } from './war-color-picker.js';
import { features, type SwatchesHost } from './features.js';
import { formatColor, parseFormatted } from './formats.js';
import { serializeColor } from './color.js';
import { fromRgbUnit } from './spaces.js';
import {
  mapGamut,
  p3Text,
  type WarColorPickerGamutReport,
} from './gamut-report.js';
import type { WarColorPickerGamutMap } from './gamut.js';

type Rec = Record<string, unknown>;
const rec = (host: SwatchesHost) => host as unknown as Rec;
interface Original {
  text: string;
  rgb: number[];
}
const originals = new WeakMap<SwatchesHost, Original>();
const hexOfRgb = (rgb: readonly number[]) =>
  serializeColor(fromRgbUnit(rgb, 1), 'hex');
const strategy = (host: SwatchesHost): WarColorPickerGamutMap =>
  (rec(host).gamutMap as WarColorPickerGamutMap | undefined) ??
  (rec(host).gamutMapping as WarColorPickerGamutMap | undefined) ??
  'css4-chroma';
const target = (host: SwatchesHost) =>
  rec(host).gamutMapTarget === 'display-p3' ? 'display-p3' : 'srgb';
const custom = (host: SwatchesHost) =>
  rec(host).customGamutMapper as ((rgb: number[]) => number[]) | undefined;

/** Parses text without mapping and remembers the unclamped colour. */
function remember(host: SwatchesHost, text: string): Original | undefined {
  const r = parseFormatted(text, { gamutMap: 'none' });
  if (!r?.meta.rgb) return undefined;
  const o = { text, rgb: r.meta.rgb };
  originals.set(host, o);
  return o;
}
function report(
  host: SwatchesHost,
  text?: string,
): WarColorPickerGamutReport | undefined {
  const o = text === undefined ? originals.get(host) : remember(host, text);
  if (!o) return undefined;
  const r = mapGamut(o.rgb, strategy(host), target(host), custom(host));
  if (r.warning) host.warn(r.warning);
  return r;
}
/** Display gamut from the color-gamut media query; simulateSrgbDisplay forces sRGB. */
function displayGamut(host: SwatchesHost): 'rec2020' | 'p3' | 'srgb' {
  if (rec(host).simulateSrgbDisplay) return 'srgb';
  const win = host.ownerDocument.defaultView;
  return (
    (['rec2020', 'p3'] as const).find(
      (g) => win?.matchMedia?.(`(color-gamut: ${g})`).matches,
    ) ?? 'srgb'
  );
}
const label = (g: string) =>
  g === 'srgb' ? 'sRGB' : g === 'p3' ? 'P3' : 'Rec.2020';
/** The value text a mapOn policy emits: 'output' maps the original only when emitted. */
function mappedValue(host: SwatchesHost): string {
  const o = originals.get(host);
  const policy = rec(host).mapOn as string | undefined;
  if (!o || policy !== 'output')
    return (host as unknown as { getValue(): string }).getValue();
  const r = mapGamut(o.rgb, strategy(host), target(host), custom(host));
  return r.target === 'display-p3' ? p3Text(r.mapped) : hexOfRgb(r.mapped);
}
function fallbackPair(host: SwatchesHost): { value: string; fallback: string } {
  const o = originals.get(host);
  const color = host.color;
  const value = o ? p3Text(o.rgb) : formatColor(color, 'display-p3');
  const fallback = o
    ? hexOfRgb(mapGamut(o.rgb, 'css4-chroma', 'srgb').mapped)
    : serializeColor(color, 'hex');
  return { value, fallback };
}
const rule = (value: string) => `[data-swatch="${value}"]{--chip:${value}}`;
const css = (c: string) => (c.startsWith('#') ? c : c);
/** Renders the display gamut badge and its limited-display note. */
function renderGamutBadge(host: SwatchesHost, gamut: string): TemplateResult {
  const g = displayGamut(host);
  return html`<p class="gamut-badge" data-gamut-badge>
    Your display:
    ${label(g)}${
      g === 'srgb' && gamut !== 'srgb'
        ? html` <span data-gamut-note
            >This display cannot show the true color.</span
          >`
        : nothing
    }
  </p>`;
}

/** Renders the original and mapped colours with their deltas. */
function renderGamutPair(
  r: NonNullable<ReturnType<typeof report>>,
  o: NonNullable<ReturnType<typeof originals.get>>,
): TemplateResult {
  const original =
    r.target === 'display-p3' || !r.inGamut ? p3Text(o.rgb) : hexOfRgb(o.rgb);
  const mapped =
    r.target === 'display-p3' ? p3Text(r.mapped) : hexOfRgb(r.mapped);
  return html`<div
      class="gamut-pair"
      role="group"
      aria-label="Gamut mapping"
      data-gamut-report
    >
      ${renderStyleElement(`
        ${[original, mapped].map(rule).join('')}
      `)}
      <span class="gamut-item" data-role="original"
        ><span class="chip" data-swatch=${css(original)}></span>Original
        ${original}</span
      >
      <span class="gamut-item" data-role="mapped"
        ><span class="chip" data-swatch=${css(mapped)}></span>Mapped
        ${mapped}</span
      >
      <span data-delta
        >Lightness ${r.delta.lightness.toFixed(3)}, chroma
        ${r.delta.chroma.toFixed(3)}, hue ${r.delta.hue.toFixed(1)}
        degrees</span
      >
    </div>`;
}

function block(host: SwatchesHost): TemplateResult | undefined {
  const parts: (TemplateResult | typeof nothing)[] = [];
  const gamut = (rec(host).workingGamut as string | undefined) ?? 'srgb';
  if (rec(host).detectDisplayGamut) parts.push(renderGamutBadge(host, gamut));
  const r = rec(host).showGamutReport ? report(host) : undefined;
  const o = originals.get(host);
  const outside = o ? !mapGamut(o.rgb, 'none', 'srgb').inGamut : false;
  if (gamut !== 'srgb')
    parts.push(
      html`<p class="gamut-hint" data-gamut-hint>
        ${outside ? 'Outside sRGB' : 'Inside sRGB'}. The dashed line marks the
        sRGB boundary.
      </p>`,
    );
  if (r && o) parts.push(renderGamutPair(r, o));
  return parts.length
    ? html`<div class="gamut" data-gamut>${parts}</div>`
    : undefined;
}
const sheets = new WeakSet<ShadowRoot>();
const CSS = `.gamut-boundary{position:absolute;inset:0;pointer-events:none;border:2px dashed;box-sizing:border-box;forced-color-adjust:none}`;
function after(host: SwatchesHost): void {
  const root = host.shadowRoot;
  const area = root?.querySelector<HTMLElement>('[data-panel="area"] .area');
  if (!root || !area) return;
  const wide =
    ((rec(host).workingGamut as string | undefined) ?? 'srgb') !== 'srgb';
  const line = area.querySelector('.gamut-boundary');
  if (!wide) return void line?.remove();
  if (!sheets.has(root) && typeof CSSStyleSheet !== 'undefined') {
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      sheets.add(root);
    } catch {
      /* constructable stylesheets unavailable */
    }
  }
  if (!line)
    area.append(
      Object.assign(host.ownerDocument.createElement('div'), {
        className: 'gamut-boundary',
      }),
    );
}
for (const [name, type] of [
  ['showGamutReport', Boolean],
  ['simulateSrgbDisplay', Boolean],
] as const)
  WarColorPicker.createProperty(name, { type, attribute: false });
Object.defineProperties(WarColorPicker.prototype, {
  gamutReport: {
    value(this: SwatchesHost, text?: string) {
      const r = report(this, text);
      this.requestUpdate();
      return r;
    },
  },
  getMappedValue: {
    value(this: SwatchesHost) {
      return mappedValue(this);
    },
  },
  getFallbackPair: {
    value(this: SwatchesHost) {
      return fallbackPair(this);
    },
  },
  displayGamut: {
    get(this: SwatchesHost) {
      return displayGamut(this);
    },
  },
});
features.gamut = { render: block };
features.after.push(after);
// The text field announces mapped input; remember its original text for reports and fallbacks.
features.after.push((host) => {
  const key = Symbol.for('war-color-picker-gamut-wired');
  const h = host as unknown as Record<symbol, boolean>;
  if (h[key]) return;
  h[key] = true;
  host.addEventListener('gamutMap', (event) => {
    const input = (event as CustomEvent<{ input: string }>).detail.input;
    remember(host, input);
    host.requestUpdate();
  });
});
