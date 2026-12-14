import { WarColorPicker } from './war-color-picker.js';
import { features, type SwatchesHost } from './features.js';

/**
 * Logical placement options (COLO-A09-F14). `start` and `end` follow the resolved
 * direction; `left` and `right` are physical and never flip.
 */
const SIDES = ['start', 'end', 'left', 'right'] as const;
type Side = (typeof SIDES)[number];
const rec = (host: SwatchesHost) => host as unknown as Record<string, unknown>;

/** Resolves an option to the logical side for the current direction (physical values are pinned). */
export function resolveSide(
  value: unknown,
  rtl: boolean,
  fallback: 'start' | 'end' | 'center' | 'top' = 'start',
): string {
  if (value === 'top' || value === 'center') return value;
  if (!SIDES.includes(value as Side)) return fallback;
  if (value === 'left') return rtl ? 'end' : 'start';
  if (value === 'right') return rtl ? 'start' : 'end';
  return value as string;
}
const CSS =
  `.cell label{display:flex;gap:4px;align-items:center}` +
  `:host([data-label-position="end"]) .cell label{flex-direction:row-reverse;justify-content:flex-end}` +
  `:host([data-label-position="top"]) .cell label{flex-direction:column;align-items:stretch}` +
  `:host([data-swatch-align="start"]) .swatches{justify-content:start}` +
  `:host([data-swatch-align="end"]) .swatches{justify-content:end}` +
  `:host([data-swatch-align="center"]) .swatches{justify-content:center}` +
  `[data-panel="eyedropper"]{display:flex}` +
  `:host([data-toolbar-side="end"]) [data-panel="eyedropper"]{justify-content:flex-end}`;
const OPTIONS: [string, string, 'start' | 'end' | 'center' | 'top'][] = [
  ['labelPosition', 'data-label-position', 'start'],
  ['swatchAlign', 'data-swatch-align', 'start'],
  ['toolbarSide', 'data-toolbar-side', 'start'],
];
function sync(host: SwatchesHost): void {
  const root = host.shadowRoot;
  if (!root) return;
  const rtl =
    host.ownerDocument.defaultView?.getComputedStyle(host).direction === 'rtl';
  let used = false;
  for (const [name, attr, fallback] of OPTIONS) {
    const value = rec(host)[name];
    if (value === undefined) host.removeAttribute(attr);
    else {
      used = true;
      host.setAttribute(attr, resolveSide(value, rtl, fallback));
    }
  }
  let style = root.querySelector<HTMLStyleElement>('style[data-placement-ui]');
  if (used && !style) {
    style = host.ownerDocument.createElement('style');
    style.dataset.placementUi = '';
    style.textContent = CSS;
    root.append(style);
  } else if (!used) style?.remove();
}
for (const name of ['labelPosition', 'swatchAlign', 'toolbarSide'])
  WarColorPicker.createProperty(name, { attribute: false });
features.after.push(sync);
