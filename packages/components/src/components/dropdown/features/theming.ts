/* eslint-disable @typescript-eslint/no-explicit-any */
/** Brand theme of the dropdown: tokens written by `brand`, its contrast report and CSS export. */
import type { ContrastCheck } from '@warlockcode/warui-themes';
import { createDropdownTheme, parseDropdownBrand } from '../dropdown-theme.js';

type Host = Record<string, any> & HTMLElement;
export type BrandReport = {
  ok: boolean;
  contrast: ContrastCheck[];
  error?: string;
};

const state = new WeakMap<
  object,
  { tokens: string[]; seen: string; result?: BrandReport }
>();

/** Writes the brand tokens to the host and records the report. */
export function applyBrand(host: Host): void {
  let own = state.get(host);
  if (!own) state.set(host, (own = { tokens: [], seen: '' }));
  own.seen = host['brand'] as string;
  for (const name of own.tokens) host.style.removeProperty(name);
  own.tokens = [];
  own.result = undefined;
  if (!own.seen) return;
  try {
    const brand = parseDropdownBrand(own.seen);
    if (!brand) throw new TypeError('Invalid brand');
    const theme = createDropdownTheme(brand);
    for (const [name, value] of Object.entries(theme.tokens)) {
      host.style.setProperty(name, value);
      own.tokens.push(name);
    }
    own.result = { ok: theme.ok, contrast: theme.contrast };
  } catch (error) {
    own.result = { ok: false, contrast: [], error: (error as Error).message };
  }
}

/** Contrast report of the current `brand`, or the reason it is invalid. */
export function brandReport(host: Host): BrandReport | undefined {
  if ((state.get(host)?.seen ?? '') !== host['brand']) applyBrand(host);
  return state.get(host)?.result;
}

/** Tokens written by `brand`, ready to paste into a stylesheet. */
export function brandTokensCss(host: Host): string {
  const brand = parseDropdownBrand(host['brand'] as string);
  return brand ? createDropdownTheme(brand).css(':root') : '';
}
