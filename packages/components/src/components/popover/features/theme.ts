/* eslint-disable @typescript-eslint/no-explicit-any */
/** Brand and accent palette theme of the popover: tokens, reports and CSS export. */
import type { ContrastCheck } from '@warlockcode/warui-themes';
import {
  createPopoverTheme,
  parsePopoverBrand,
  popoverPaletteTokens,
  resolvePopoverPalette,
  type PopoverPaletteReport,
} from '../popover-theme.js';

type Host = Record<string, any> & HTMLElement;
export type BrandReport = {
  ok: boolean;
  contrast: ContrastCheck[];
  error?: string;
};

const state = new WeakMap<
  object,
  {
    tokens: string[];
    key: string;
    brand?: BrandReport;
    palette?: PopoverPaletteReport;
  }
>();

/** Writes the brand and palette tokens to the host and records the reports. */
export function applyTheme(host: Host): void {
  let own = state.get(host);
  if (!own) state.set(host, (own = { tokens: [], key: '' }));
  const key = `${host['brand'] as string}|${host['accentPalette'] as string}`;
  if (key === own.key) return;
  own.key = key;
  for (const name of own.tokens) host.style.removeProperty(name);
  own.tokens = [];
  own.brand = undefined;
  own.palette = undefined;
  const mine = own;
  const write = (tokens: Record<string, string>) => {
    for (const [name, value] of Object.entries(tokens)) {
      host.style.setProperty(name, value);
      mine.tokens.push(name);
    }
  };
  const palette = resolvePopoverPalette(host['accentPalette'] as string);
  if (palette) {
    const out = popoverPaletteTokens(palette);
    write(out.tokens);
    own.palette = out.report;
  }
  if (!host['brand']) return;
  try {
    const brand = parsePopoverBrand(host['brand'] as string);
    if (!brand) throw new TypeError('Invalid brand');
    const theme = createPopoverTheme(brand);
    write(theme.tokens);
    own.brand = { ok: theme.ok, contrast: theme.contrast };
  } catch (error) {
    own.brand = { ok: false, contrast: [], error: (error as Error).message };
  }
}

export function brandReport(host: Host): BrandReport | undefined {
  applyTheme(host);
  return state.get(host)?.brand;
}

export function paletteReport(host: Host): PopoverPaletteReport | undefined {
  applyTheme(host);
  return state.get(host)?.palette;
}

export function brandTokensCss(host: Host): string {
  const brand = parsePopoverBrand(host['brand'] as string);
  return brand ? createPopoverTheme(brand).css(':root') : '';
}
