import type { ContrastCheck } from '@warlockcode/warui-themes';
import { applyMenuBarTheme } from './menu-bar-apply-theme.js';
import { getMenuBarInternals } from './menu-bar-internals.js';
import { type MenuBarPaletteReport, parseMenuBarBrand, createMenuBarTheme } from './menu-bar-theme.js';
import 'lit';
import { getMenuBarHost } from './menu-bar-host.js';
import { MenuBarBaseState } from './menu-bar-base-state.js';

/** Brand and palette reports of the menu bar. */
export abstract class MenuBarBaseReports extends MenuBarBaseState {
  /**
   * Contrast report of the current `brand`, or the reason it is invalid.
   * @exception sync-public-contract: a getter must answer at once.
   */
  get brandReport():
    { ok: boolean; contrast: ContrastCheck[]; error?: string } | undefined {
    applyMenuBarTheme(getMenuBarHost(this));
    return getMenuBarInternals(this).brandResult;
  }


  /**
   * How readable the palette accent is on the page.
   * @exception sync-public-contract: a getter must answer at once.
   */
  get paletteReport(): MenuBarPaletteReport | undefined {
    applyMenuBarTheme(getMenuBarHost(this));
    return getMenuBarInternals(this).paletteReport;
  }


  /**
   * Brand tokens as a stylesheet block to paste.
   * @exception sync-public-contract: a getter must answer at once.
   */
  get brandTokensCss(): string {
    const host = getMenuBarHost(this);
    const brand = parseMenuBarBrand(host.brand);
    return brand ? createMenuBarTheme(brand).css(':root') : '';
  }
}
