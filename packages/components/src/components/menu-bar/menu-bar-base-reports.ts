import type { ContrastCheck } from '@warlockcode/warui-themes';
import { getMenuBarInternals } from './menu-bar-internals.js';
import type { MenuBarPaletteReport } from './menu-bar-theme.js';
import type * as Theming from './features/theming.js';
import 'lit';
import { getMenuBarHost } from './menu-bar-host.js';
import { MenuBarBaseState } from './menu-bar-base-state.js';

/** Brand and palette reports of the menu bar. */
export abstract class MenuBarBaseReports extends MenuBarBaseState {
  /**
   * Contrast report of the current `brand`, or the reason it is invalid.
   * The theme code loads when `brand` or `palette` is first set: await
   * `updateComplete` before the first read. `undefined` until then, without a
   * brand, or if the download failed.
   * @exception sync-public-contract: a getter must answer at once.
   */
  get brandReport():
    { ok: boolean; contrast: ContrastCheck[]; error?: string } | undefined {
    this.feature<typeof Theming>('theming')?.applyMenuBarTheme(
      getMenuBarHost(this),
    );
    return getMenuBarInternals(this).brandResult;
  }


  /**
   * How readable the palette accent is on the page.
   * The theme code loads when `brand` or `palette` is first set: await
   * `updateComplete` before the first read. `undefined` until then, without a
   * palette, or if the download failed.
   * @exception sync-public-contract: a getter must answer at once.
   */
  get paletteReport(): MenuBarPaletteReport | undefined {
    this.feature<typeof Theming>('theming')?.applyMenuBarTheme(
      getMenuBarHost(this),
    );
    return getMenuBarInternals(this).paletteReport;
  }


  /**
   * Brand tokens as a stylesheet block to paste.
   * The theme code loads when `brand` or `palette` is first set: await
   * `updateComplete` before the first read. `''` until then, without a brand,
   * or if the download failed.
   * @exception sync-public-contract: a getter must answer at once.
   */
  get brandTokensCss(): string {
    const theming = this.feature<typeof Theming>('theming');
    return theming?.getMenuBarBrandCss(getMenuBarHost(this).brand) ?? '';
  }
}
