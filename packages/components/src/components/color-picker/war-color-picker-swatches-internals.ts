import { type WarColorPickerColor, channels } from './color.js';
import type { SwatchesHost } from './features.js';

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
  token?: string;
}


export const CSS = `.search{display:flex;gap:8px;align-items:center;margin-block-end:6px}
.count{font-size:12px}
.sw .tpl{pointer-events:none}
.gh{margin:8px 0 4px;font-size:12px;font-weight:600;background:none;border:0;padding:0;color:inherit}
.tabs{display:flex;gap:4px;overflow-x:auto}
.matrix{grid-template-columns:auto repeat(var(--mcols,8),var(--war-swatch-size,var(--_size)))!important}
.ch,.rh{font-size:11px;align-self:center;justify-self:center}
.gap{display:block}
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

export const rec = (host: SwatchesHost) => host as unknown as Rec;

export const strOf = (v: unknown, d: string): string =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : d;

export const num = (host: SwatchesHost, name: string, fallback: number) => {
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
