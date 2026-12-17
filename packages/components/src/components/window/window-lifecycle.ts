import type { PropertyValues } from 'lit';
import { resolveLength, type WarWindowBounds } from './window-geometry.js';
import { windows } from './window-manager.js';
import type { WarWindowLifecycleDetail } from './window-types.js';
import type { WindowHost } from './window-host.js';
import type { WarWindow } from './war-window.js';

/** Executes firstUpdated for WarWindow. */
export function firstUpdated(host: WindowHost): void {
  host.readUrl();
  host.emit<WarWindowLifecycleDetail>('create', { cause: 'programmatic' });
}

/** Executes willUpdate for WarWindow. */
export function willUpdate(host: WindowHost, changed: PropertyValues): void {
  host.renderStart = performance.now();
  if (changed.has('windowState') && host.windowState !== host.appliedState)
    host.syncState('programmatic');
}

/** Executes updated for WarWindow. */
export function updated(host: WindowHost, changed: PropertyValues): void {
  const took = performance.now() - host.renderStart;
  host.renders += 1;
  host.renderTime += took;
  if (took > host.renderBudget) host.slowRenders += 1;
  host.syncLocale();
  if (changed.has('writingMode')) host.style.writingMode = host.writingMode;
  if (changed.has('opacity') || changed.has('backgroundBlur')) {
    host.style.setProperty('--war-window-opacity', `${host.opacity * 100}%`);
    host.style.setProperty('--war-window-blur', `${host.backgroundBlur}px`);
  }
  if (changed.has('collapsed') && host.shown) host.applyBounds();
  // Wrappers may set `boundary` after `open`; fit the new area.
  if (changed.get('boundary') !== undefined) host.refit();
  if (changed.has('timeout') && host.shown) host.resume();
  if (changed.has('badge') || changed.has('heading')) windows.changed();
  if (changed.has('open') && host.open !== host.shown) {
    if (host.pending) return;
    void host.request(host.open, 'programmatic', true);
    return;
  }
  const moved = (['x', 'y', 'width', 'height'] as const).filter(
    (key) => changed.has(key) && changed.get(key) !== undefined,
  );
  if (moved.length && host.bounds) {
    const area = host.area();
    const next: Partial<WarWindowBounds> = {};
    for (const key of moved) {
      const horizontal = key === 'x' || key === 'width';
      next[key] = resolveLength(
        host[key],
        horizontal ? area.width : area.height,
        horizontal ? host.bounds.width : host.bounds.height,
        host.bounds[key],
      );
    }
    host.setBounds(next);
  }
}
