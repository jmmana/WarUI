import type { WarWindowBounds } from './window-geometry.js';
import { windows, windowStorage } from './window-manager.js';
import type { WarWindowSnapshot, WarWindowInteractionDetail } from './window-types.js';
import type { WindowHost } from './window-host.js';
import type { WarWindow } from './war-window.js';

/** Executes holdUpdates for WarWindow. */
export function holdUpdates(host: WindowHost): void {
  host.holding = true;
}

/** Executes releaseUpdates for WarWindow. */
export function releaseUpdates(host: WindowHost): void {
  host.holding = false;
  host.held?.();
  host.held = null;
}

/** Executes diagnostics for WarWindow. */
export function diagnostics(host: WindowHost): { renders: number; averageRenderMs: number; slowRenders: number; renderBudget: number; openWindows: number; } {
  return {
    renders: host.renders,
    averageRenderMs: host.renders
      ? Math.round((host.renderTime / host.renders) * 100) / 100
      : 0,
    slowRenders: host.slowRenders,
    renderBudget: host.renderBudget,
    openWindows: windows.getWindows(true).length,
  };
}

/** Executes getState for WarWindow. */
export function getState(host: WindowHost): WarWindowSnapshot {
  return {
    id: host.id,
    open: host.open,
    windowState: host.windowState,
    ...host.getBounds(),
  };
}

/** Executes setState for WarWindow. */
export function setState(host: WindowHost, snapshot: Partial<WarWindowSnapshot>): void {
  if (snapshot.open !== undefined) host.open = snapshot.open;
  host.setBounds(snapshot);
  if (snapshot.windowState) host.windowState = snapshot.windowState;
}

/** Executes persist for WarWindow. */
export function persist(host: WindowHost): void {
  if (host.persistKey && host.bounds)
    windowStorage()?.setItem(host.persistKey, JSON.stringify(host.bounds));
}

/** Executes record for WarWindow. */
export function record(host: WindowHost, name: string): void {
  host.stats[name] = (host.stats[name] ?? 0) + 1;
  host.emit<WarWindowInteractionDetail>('interaction', { name });
}

/** Executes getStats for WarWindow. */
export function getStats(host: WindowHost): Record<string, number> {
  return { ...host.stats };
}

/** Executes resetStats for WarWindow. */
export function resetStats(host: WindowHost): void {
  host.stats = {};
}

/** Executes replay for WarWindow. */
export function replay(host: WindowHost, from: WarWindowBounds[], to: WarWindowBounds[]): boolean {
  const next = from.pop();
  if (!next) return false;
  to.push(host.getBounds());
  host.replaying = true;
  host.setBounds(next);
  host.replaying = false;
  return true;
}

/** Executes undo for WarWindow. */
export function undo(host: WindowHost): boolean {
  if (host.history && !host.shown) {
    void host.show();
    return true;
  }
  return host.replay(host.past, host.future);
}

/** Executes redo for WarWindow. */
export function redo(host: WindowHost): boolean {
  return host.replay(host.future, host.past);
}

/** Executes writeUrl for WarWindow. */
export function writeUrl(host: WindowHost, open: boolean): void {
  const view = host.ownerDocument.defaultView;
  if (!host.syncUrl || !view) return;
  const names = view.location.hash.slice(1).split('&').filter(Boolean);
  const token = `window=${encodeURIComponent(host.syncUrl)}`;
  if (names.includes(token) === open) return;
  const next = open
    ? [...names, token]
    : names.filter((name) => name !== token);
  const url = `${view.location.pathname}${view.location.search}${
    next.length ? `#${next.join('&')}` : ''
  }`;
  // Opening adds a history entry, so Back closes the window.
  view.history[open ? 'pushState' : 'replaceState'](null, '', url);
}

/** Executes readUrl for WarWindow. */
export function readUrl(host: WindowHost): void {
  const view = host.ownerDocument.defaultView;
  if (!host.syncUrl || !view) return;
  const open = view.location.hash
    .slice(1)
    .split('&')
    .includes(`window=${encodeURIComponent(host.syncUrl)}`);
  if (open !== host.shown) void (open ? host.show() : host.close('route'));
}
