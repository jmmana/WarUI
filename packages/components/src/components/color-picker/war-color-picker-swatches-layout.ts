import type { SwatchesHost } from './features.js';
import type { TemplateResult } from 'lit';
import { type Section, type View, SIZES, indicatorColor } from './war-color-picker-swatches-appearance.js';
import { type WarColorPickerSwatch, rec, colorKey, strOf, num, CSS, cssHex } from './war-color-picker-swatches-internals.js';
import { wireTokens, tokenOf, referenceOf } from './war-color-picker-swatches-tokens.js';

export const collapsed = new WeakMap<SwatchesHost, Set<string>>();

export const activeTab = new WeakMap<SwatchesHost, string>();


export type SwatchTemplate = (
  ctx: Record<string, unknown>,
) => TemplateResult | string;

export type SwatchEntry = Section['items'][number];


export interface SwatchContext {
  host: SwatchesHost;
  secs: Section[];
  view: View;
  cols: number;
  tips: boolean;
  delay: number;
  wrap: string;
  template: SwatchTemplate | undefined;
  tabIndex: number;
  pickedSw: WarColorPickerSwatch | undefined;
  noneActive: boolean;
  indicator: string;
  hide: () => void;
  show: (i: number, wait: number) => void;
}


export interface GridLayout {
  base: number;
  colsHere: number;
  heads: boolean;
  rowNames: string[];
  isMatrix: boolean;
}


/** Warns when a custom swatch template renders interactive controls. */
export function warnOnTemplateControls(host: SwatchesHost): void {
  queueMicrotask(
    () =>
      void host.updateComplete.then(() => {
        if (
          host.shadowRoot?.querySelector(
            '.sw button, .sw a[href], .sw input, .sw select, .sw textarea',
          )
        )
          host.warn(
            'swatchTemplate content must not contain interactive controls.',
          );
      }),
  );
}


/** Finds the swatch matching the colour, honouring tokens and the preferred palette. */
export function resolvePickedSwatch(
  host: SwatchesHost,
  all: WarColorPickerSwatch[],
  noneActive: boolean,
): WarColorPickerSwatch | undefined {
  const preferred = rec(host).selectedPaletteId as string | undefined;
  const key = colorKey(host.color);
  const matches = (sw: WarColorPickerSwatch) => colorKey(sw.color) === key;
  wireTokens(host);
  const tk = tokenOf(host);
  const incoming =
    typeof rec(host).value === 'string'
      ? (rec(host).value as string)
      : undefined;
  if (incoming && tk.name === undefined) {
    const hit = all.find(
      (sw) => sw.token && referenceOf(host, sw.token) === incoming,
    );
    if (hit) tk.name = hit.token;
  }
  const tokenSw =
    tk.name === undefined ? undefined : all.find((sw) => sw.token === tk.name);
  if (tokenSw && colorKey(tokenSw.color) !== key)
    queueMicrotask(() => {
      tk.selecting = true;
      host.setColor(tokenSw.color);
      tk.selecting = false;
    });
  return noneActive
    ? undefined
    : (tokenSw ??
        ((preferred &&
          all.find((sw) => sw.paletteId === preferred && matches(sw))) ||
          all.find(matches)));
}


/** Resolves the named sections, tab mode, active tab and visible sections. */
export function resolveTabState(
  host: SwatchesHost,
  secs: Section[],
  pickedSw: WarColorPickerSwatch | undefined,
) {
  const layout = strOf(rec(host).paletteLayout, 'groups');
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
  return { named, tabbed, active, visible };
}


/** Computes the roving tab index: focused, none, picked or first swatch. */
export function computeTabIndex(
  view: View,
  flat: SwatchEntry[],
  secs: Section[],
  visible: Section[],
  pickedSw: WarColorPickerSwatch | undefined,
  noneActive: boolean,
): number {
  const none = flat.indexOf('none');
  if (view.focus !== undefined) return view.focus;
  if (noneActive && none >= 0) return none;
  if (pickedSw) return flat.indexOf(pickedSw);
  const v0 = visible[0]!;
  const off = secs
    .slice(0, secs.indexOf(v0))
    .reduce((n, x) => n + x.items.length, 0);
  return (
    off +
    Math.max(
      0,
      v0.items.findIndex((x) => typeof x === 'object'),
    )
  );
}


/** Builds the stylesheet text: sizes, shape, matrix columns and swatch colours. */
export function buildSwatchCss(
  host: SwatchesHost,
  secs: Section[],
  flat: SwatchEntry[],
  cols: number,
): string {
  let size = SIZES[String(rec(host).swatchSize)] ?? num(host, 'swatchSize', 24);
  if (size < 12) {
    host.warn('swatchSize below 12 was clamped to 12.');
    size = 12;
  }
  const shape = strOf(rec(host).swatchShape, 'rounded');
  const radius = shape === 'circle' ? '50%' : shape === 'square' ? '0' : '4px';
  const pair = (rec(host).indicatorContrastColors as
    [string, string] | undefined) ?? [`#${'0'.repeat(6)}`, `#${'f'.repeat(6)}`];
  return (
    CSS +
    `.swatches{--cols:${cols};--_size:${size}px;--_radius:${radius};gap:${Math.max(num(host, 'swatchGap', 4), num(host, 'minTargetSize', 24) - size)}px}` +
    secs
      .filter((x) => x.matrix)
      .map(
        (x) =>
          `.matrix[data-sec="${x.id}"]{--mcols:${x.matrix!.byHue ? x.matrix!.shades.length : x.matrix!.hues.length}}`,
      )
      .join('') +
    flat
      .map((sw, i) =>
        typeof sw !== 'object'
          ? ''
          : `.sw[data-i="${i}"]{--sw:${cssHex(sw.color)};--ind:${indicatorColor(sw.color, pair, (t) => host.parseAny(t))}}`,
      )
      .join('')
  );
}


/** Creates the tooltip show and hide handlers of a view. */
export function createTooltipControls(host: SwatchesHost, view: View) {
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
  return { hide, show };
}
