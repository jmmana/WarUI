import type { ButtonGroupHost } from './button-group-host.js';
import type { PropertyValues } from 'lit';
import type { WarButtonGroup } from './war-button-group.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { buttonGroupMessages } from './button-group-constants.js';
import type { WarButtonGroupLocaleChange } from './button-group-types.js';
import { computeCaptureA11ySnapshot } from './button-group-accessibility.js';
import { syncForm } from './button-group-form-lifecycle.js';
import { getActiveClock, emitRender, emitWarning } from './button-group-metrics.js';
import { syncObservers } from './button-group-error-recovery.js';
import { syncStates, syncCustomStyles } from './button-group-theme-sync.js';
import { applyFit, applyToggleCompletion } from './button-group-overflow-fit.js';
import { getTRaw } from './button-group-locale-formatting.js';
import { applyPlaceIndicator } from './button-group-mixed-selection.js';

/** Executes updated for WarButtonGroup. */
export function updated(
  host: ButtonGroupHost,
  changed: PropertyValues<WarButtonGroup>,
): void {
  if (!host.accessibleName && !host.hasHeaderContent) {
    emitWarning(host, 'needs an accessible name: set label or aria-label.');
    devWarn(
      'war-button-group',
      'needs an accessible name: set label or aria-label.',
      (host.constructor as unknown as typeof WarButtonGroup).development ||
        isDevMode(),
    );
  }
  host.toggleAttribute('data-no-animate', !host.animated);
  host.toggleAttribute('data-compact', host.compact);
  host.setAttribute('data-health', host.health);
  if (changed.has('resizeMode') || changed.has('lazyParts')) {
    syncObservers(host);
  }
  host.sync();
  if (!host.baselineSnapshot) {
    host.baselineSnapshot = computeCaptureA11ySnapshot(host);
  }
  if (host.mode === 'single' && host.indicator === 'slider') {
    applyPlaceIndicator(host);
  }
  syncCustomStyles(host);
  syncStates(host);
  syncForm(host);
  syncLocale(host);
  if (host.overflow === 'menu' || changed.has('overflow')) applyFit(host);
  if ((changed as PropertyValues).has('openMenu') || changed.has('locale')) {
    applyToggleCompletion(host);
  }
  if (host.focusConfirm && host.confirming) {
    host.focusConfirm = false;
    host.shadowRoot
      ?.querySelector<HTMLElement>('.confirm-action[data-cancel]')
      ?.focus();
  }
  emitRender(host);
}
/** Executes syncLocale for WarButtonGroup. */
export function syncLocale(host: ButtonGroupHost): void {
  const locale = host.effectiveLocale;
  const direction = host.resolvedDirection;
  if (locale !== host.loadedFor) {
    host.loadedFor = locale;
    void buttonGroupMessages.load(locale).then(
      () => {
        if (host.isConnected && host.loadedFor === locale) host.requestUpdate();
      },
      () => {
        /* English catalog stays available */
      },
    );
  }
  const key = `${locale}|${direction}`;
  const previous = host.announcedLocale;
  host.announcedLocale = key;
  if (previous !== undefined && previous !== key) {
    const announcement = getTRaw(host, 'buttonGroupLocaleChanged', {
      language: locale,
    });
    const statusEl = host.shadowRoot?.querySelector('#locale-status');
    if (statusEl) statusEl.textContent = announcement;
    host.emit<WarButtonGroupLocaleChange>('localechange', {
      locale,
      direction,
    });
  }
}
/** Executes stopAll for WarButtonGroup. */
export function closeAll(host: ButtonGroupHost): void {
  getActiveClock(host).clearTimeout(host.feedbackTimer);
  getActiveClock(host).clearTimeout(host.tipTimer);
  getActiveClock(host).clearTimeout(host.undoTimer);
  clearTimeout(host.typeaheadTimer);
  clearTimeout(host.announcementTimer);
  host.confirmDisposer?.();
  host.confirmDisposer = undefined;
  host.repeating?.stop();
  for (const [button, work] of host.pending) {
    getActiveClock(host).clearTimeout(work.timer);
    work.controller.abort();
    button.removeAttribute('loading');
  }
  host.pending.clear();
}
/** Executes shouldUpdate for WarButtonGroup. */
export function shouldUpdate(
  host: ButtonGroupHost,
  changed: PropertyValues<WarButtonGroup>,
): boolean {
  if (host.isPaused) {
    host.pendingWhilePaused = true;
    for (const key of changed.keys()) host.pausedKeys.add(key);
    return false;
  }
  return true;
}
