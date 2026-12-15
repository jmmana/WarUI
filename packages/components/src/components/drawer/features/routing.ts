/**
 * Drawer URL hash binding, browser Back dismissal, close-on-navigate and global hotkey.
 * Roadmap IDs: DRAW-A04-F19, DRAW-A04-F20, DRAW-A04-F21.
 */
import type { WarDrawer } from '../war-drawer.js';
import type { DrawerInternals } from './internals.js';

const internal = (host: WarDrawer) => host as unknown as DrawerInternals;

export function onHotkey(host: WarDrawer, event: KeyboardEvent): void {
  if (!host.hotkey || event.defaultPrevented) return;
  const keys = host.hotkey.toLowerCase().split('+');
  const key = keys.pop()!;
  const code = `key${key}`;
  if (
    (event.key.toLowerCase() !== key && event.code.toLowerCase() !== code) ||
    event.altKey !== keys.includes('alt') ||
    event.ctrlKey !== keys.includes('ctrl') ||
    event.metaKey !== keys.includes('meta') ||
    event.shiftKey !== keys.includes('shift')
  )
    return;
  event.preventDefault();
  if (host.mode === 'permanent') internal(host).panelElement()?.focus();
  else void host.toggle('hotkey');
}

export function onNavigate(host: WarDrawer): void {
  if (
    host.closeOnNavigate &&
    host.mode === 'temporary' &&
    internal(host).target
  )
    void host.hide('navigation');
}

export function onHash(host: WarDrawer): void {
  if (!host.hash || host.mode === 'permanent') return;
  const wanted = location.hash === `#${host.hash}`;
  const self = internal(host);
  if (wanted !== self.target) void self.request(wanted, 'navigation', 'method');
}

export function writeHash(host: WarDrawer, open: boolean): void {
  if (!host.hash) return;
  const present = location.hash === `#${host.hash}`;
  if (open && !present) history.pushState(history.state, '', `#${host.hash}`);
  else if (!open && present)
    history.replaceState(
      history.state,
      '',
      location.pathname + location.search,
    );
}

export function syncBack(host: WarDrawer, open: boolean): void {
  const self = internal(host);
  if (!host.closeOnBack || host.mode !== 'temporary') return;
  if (open && !self.backEntry) {
    history.pushState({ ...history.state, warDrawer: true }, '');
    self.backEntry = true;
  } else if (!open && self.backEntry) {
    self.backEntry = false;
    self.skipBack = true;
    history.back();
  }
}

export function onBack(host: WarDrawer): void {
  const self = internal(host);
  if (self.skipBack) {
    self.skipBack = false;
    return;
  }
  if (!self.backEntry) return;
  self.backEntry = false;
  if (self.target) void self.request(false, 'navigation', 'user');
}
