import { getMenuBarHost } from './menu-bar-host.js';
import { MenuBarBaseReports } from './menu-bar-base-reports.js';

/** Input mode of the menu bar; the gestures are in the menus feature. */
export abstract class MenuBarBaseGestures extends MenuBarBaseReports {
  /**
   * The input type in use: the override, or what the last interaction came from.
   * @exception sync-public-contract: returns the mode to the caller of getInputMode().
   */
  getInputMode(): 'touch' | 'pointer' {
    const host = getMenuBarHost(this);
    return host.inputMode === 'auto' ? host.lastPointer : host.inputMode;
  }
}
