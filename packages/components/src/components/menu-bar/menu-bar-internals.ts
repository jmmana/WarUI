import type { ContrastCheck } from '@warlockcode/warui-themes';
import type { MenuBarPaletteReport } from './menu-bar-theme.js';

/** Theme state a menu bar keeps privately; one record per element. */
export interface MenuBarInternals {
  themeTokens: string[];
  themeKey: string;
  brandResult?: { ok: boolean; contrast: ContrastCheck[]; error?: string };
  paletteReport?: MenuBarPaletteReport;
}

const INTERNALS = new WeakMap<object, MenuBarInternals>();

/** Returns the private theme state of an element, creating it on first use. @exception default-path */
export function getMenuBarInternals(element: object): MenuBarInternals {
  let internals = INTERNALS.get(element);
  if (!internals) {
    internals = { themeTokens: [], themeKey: '' };
    INTERNALS.set(element, internals);
  }
  return internals;
}
