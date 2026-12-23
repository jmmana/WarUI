import type { PropertyValues } from 'lit';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import type { FabHost } from './fab-host.js';
import type { WarFab } from './war-fab.js';
import { syncSizeObserver } from './fab-resize.js';
import { applyStates, applyTheme } from './fab-appearance.js';
import { computeChangesSince, createSnapshot } from './fab-announcements.js';
import { toggleOutsideListener } from './fab-pointer.js';

/** Executes updated for WarFab. */
export function updated(host: FabHost, changed: PropertyValues<WarFab>): void {
  host.placement?.afterRender();
  host.renders++;
  host.renderMs = performance.now() - host.renderStart;
  if (changed.has('collapseBelow')) syncSizeObserver(host);
  if (changed.has('pseudoLocale')) {
    if (host.pseudoLocale) host.setAttribute('dir', 'rtl');
    else if (changed.get('pseudoLocale')) host.removeAttribute('dir');
  }
  if (changed.has('shortcut')) host.work.listen(Boolean(host.shortcut));
  if (changed.has('theme') || changed.has('density')) applyTheme(host);
  if (changed.has('open') && changed.get('open') !== undefined)
    host.work.saveOpen();
  if (changed.has('context') && changed.get('context') !== undefined)
    host.emit('context-change', { context: host.context ?? '' });
  applyStates(host);
  const now = createSnapshot(host);
  if (host.seen) {
    const summary = computeChangesSince(host, host.seen);
    if (summary) {
      host.summary = summary;
      host.emit('change-summary', { summary });
      host.announceKey('changedLabel', { value: now.label }, 'verbose');
    }
  }
  host.seen = now;
  if (changed.has('open')) toggleOutsideListener(host, host.open);
  const focus = host.pendingFocus;
  host.pendingFocus = undefined;
  if (focus && host.isOpen) focus()?.focus();
  if (host.isFocusedWithin && changed.has('actions') && host.shadowRoot) {
    const active = host.shadowRoot.activeElement;
    if (!active || !active.isConnected) host.focus();
  }
  if (
    (changed.has('label') ||
      (changed as Map<PropertyKey, unknown>).has('slotted') ||
      changed.has('extended')) &&
    !host.accessibleName &&
    !host.textContent?.trim()
  ) {
    devWarn(
      'war-fab',
      'requires a label: an icon-only FAB has no accessible name.',
      (host.constructor as unknown as typeof WarFab).development || isDevMode(),
    );
  }
}

/** Executes pause for WarFab. */
export function setPaused(host: FabHost): void {
  host.isHeld = true;
}

/** Executes resume for WarFab. */
export function applyResume(host: FabHost): void {
  host.isHeld = false;
  host.requestUpdate();
}

/** Executes shouldUpdate for WarFab. */
export function shouldUpdate(host: FabHost): boolean {
  return !host.isHeld;
}
