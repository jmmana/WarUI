import type { ButtonGroupHost } from './button-group-host.js';
import type { PropertyValues } from 'lit';
import type { WarButtonGroup } from './war-button-group.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { buttonGroupMessages } from './button-group-constants.js';
import type { WarButtonGroupLocaleChange } from './button-group-types.js';

/** Executes updated for WarButtonGroup. */
export function updated(
  host: ButtonGroupHost,
  changed: PropertyValues<WarButtonGroup>,
): void {
  if (!host.accessibleName && !host.hasHeaderContent) {
    host.recordWarning('needs an accessible name: set label or aria-label.');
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
    host.syncObservers();
  }
  host.sync();
  if (!host.baselineSnapshot) {
    host.baselineSnapshot = host.captureA11ySnapshot();
  }
  if (host.mode === 'single' && host.indicator === 'slider') {
    host.placeIndicator();
  }
  host.syncCustomStyles();
  host.syncStates();
  host.syncForm();
  host.syncLocale();
  if (host.overflow === 'menu' || changed.has('overflow')) host.fit();
  if ((changed as PropertyValues).has('openMenu') || changed.has('locale')) {
    host.afterToggle();
  }
  if (host.focusConfirm && host.confirming) {
    host.focusConfirm = false;
    host.shadowRoot
      ?.querySelector<HTMLElement>('.confirm-action[data-cancel]')
      ?.focus();
  }
  host.recordRender();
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
    const announcement = host.tRaw('buttonGroupLocaleChanged', {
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
export function stopAll(host: ButtonGroupHost): void {
  host.activeClock.clearTimeout(host.feedbackTimer);
  host.activeClock.clearTimeout(host.tipTimer);
  host.activeClock.clearTimeout(host.undoTimer);
  clearTimeout(host.typeaheadTimer);
  clearTimeout(host.announcementTimer);
  host.confirmDisposer?.();
  host.confirmDisposer = undefined;
  host.repeating?.stop();
  for (const [button, work] of host.pending) {
    host.activeClock.clearTimeout(work.timer);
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
