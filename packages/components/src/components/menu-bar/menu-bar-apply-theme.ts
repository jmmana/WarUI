import {
  createMenuBarTheme,
  menuBarPaletteTokens,
  parseMenuBarBrand,
  resolveMenuBarPalette,
} from './menu-bar-theme.js';
import { getMenuBarInternals } from './menu-bar-internals.js';
import type { WarMenuBar } from './war-menu-bar.js';

/** Writes the brand and palette tokens on the host and records their reports. @exception default-path */
export function applyMenuBarTheme(
  host: Pick<WarMenuBar, 'brand' | 'palette' | 'style'>,
): void {
  const internals = getMenuBarInternals(host);
  const key = `${host.brand}|${host.palette}`;
  if (key === internals.themeKey) return;
  internals.themeKey = key;
  for (const name of internals.themeTokens) host.style.removeProperty(name);
  internals.themeTokens = [];
  internals.brandResult = undefined;
  internals.paletteReport = undefined;
  const write = (tokens: Record<string, string>) => {
    for (const [name, value] of Object.entries(tokens)) {
      host.style.setProperty(name, value);
      internals.themeTokens.push(name);
    }
  };
  const palette = resolveMenuBarPalette(host.palette);
  if (palette) {
    const out = menuBarPaletteTokens(palette);
    write(out.tokens);
    internals.paletteReport = out.report;
  }
  if (!host.brand) return;
  try {
    const brand = parseMenuBarBrand(host.brand);
    if (!brand) throw new TypeError('Invalid brand');
    const theme = createMenuBarTheme(brand);
    write(theme.tokens);
    internals.brandResult = { ok: theme.ok, contrast: theme.contrast };
  } catch (error) {
    internals.brandResult = {
      ok: false,
      contrast: [],
      error: (error as Error).message,
    };
  }
}

/** The brand tokens as a stylesheet block, or '' without a brand. @exception default-path */
export function getMenuBarBrandCss(input: string): string {
  const brand = parseMenuBarBrand(input);
  return brand ? createMenuBarTheme(brand).css(':root') : '';
}
