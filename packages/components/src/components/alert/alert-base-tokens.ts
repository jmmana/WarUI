import { getAccessibilitySnapshot, getFocusables, onKeyDown, handleCompositionStart, handleCompositionEnd, focusOnOpen, focusOnClose } from './alert-accessibility.js';
import { getAlertHost } from './alert-host.js';
import { applyBrandTokens, getInspectTokens, formatNumber, formatDate, getLocale, syncTokens, getPartTestId } from './alert-theming.js';
import { handleValidity, syncValidation, syncSizeObserver, applyReleaseResources, report } from './alert-observers.js';
import { renderBody } from './alert-render.js';
import { state, close, hide, show, toggle, setLifecycle } from './alert-visibility.js';
import { getRemainingTime, getEffectiveDuration, applyArmTimer, handleTimer, syncPause, handleEnter, handleLeave, handleFocusIn, handleFocusOut } from './alert-timer.js';
import { dismissedHistory } from './alert-shared-state.js';
import { AlertStateBase } from './alert-base-state.js';
import type { WarAlert } from './war-alert.js';

/** Holds the token, locale, keyboard, validation and history members of the alert. */
export class AlertTokensBase extends AlertStateBase {
  /** Serializable description of what assistive technology gets. */
  getAccessibilitySnapshot(): { role: string; name: string; description: string; politeness: string; focusable: string[]; } { return getAccessibilitySnapshot(getAlertHost(this)); }

  protected focusables(): HTMLElement[] { return getFocusables(getAlertHost(this)); }

  /** Applies a whole token package in one call. */
  applyBrandTokens(theme: { [token: string]: string }): void { applyBrandTokens(getAlertHost(this), theme); }

  /** Public tokens with their description and computed value. */
  inspectTokens(): { name: string; description: string; value: string }[] { return getInspectTokens(getAlertHost(this)); }

  formatNumber(value: number, options?: Intl.NumberFormatOptions): string { return formatNumber(getAlertHost(this), value, options); }

  formatDate(value: string): string { return formatDate(getAlertHost(this), value); }

  protected get locale(): string { return getLocale(getAlertHost(this)); }

  protected syncTokens(): void { syncTokens(getAlertHost(this)); }

  protected partTestId(suffix: string): string | undefined { return getPartTestId(getAlertHost(this), suffix); }

  protected readonly onKeyDown = (event: KeyboardEvent): void => onKeyDown(getAlertHost(this), event);

  protected readonly onCompositionStart = (): void => handleCompositionStart(getAlertHost(this));

  protected readonly onCompositionEnd = (): void => handleCompositionEnd(getAlertHost(this));

  protected focusOnOpen(): void { focusOnOpen(getAlertHost(this)); }

  protected focusOnClose(): void { focusOnClose(getAlertHost(this)); }

  protected readonly onValidity = (event: Event): void => handleValidity(getAlertHost(this), event);

  protected syncValidation(): void { syncValidation(getAlertHost(this)); }

  protected syncSizeObserver(): void { syncSizeObserver(getAlertHost(this)); }

  protected releaseResources(): void { applyReleaseResources(getAlertHost(this)); }

  protected report(name: string, since: number): void { report(getAlertHost(this), name, since); }

  protected renderBody() { return renderBody(getAlertHost(this)); }

  /** `closed`, `entering`, `open` or `exiting`. */
  get state(): 'closed' | 'entering' | 'open' | 'exiting' { return state(getAlertHost(this)); }

  /** Milliseconds left before auto-close (0 when no timer runs). */
  get remainingTime(): number { return getRemainingTime(getAlertHost(this)); }

  /** Alerts dismissed in this page, newest last (capped by `historySize`). */
  get history(): readonly WarAlert[] {
    return [...dismissedHistory];
  }

  /** Closes the alert (alias of `dismiss()`). */
  close(): boolean { return close(getAlertHost(this)); }

  hide(): boolean { return hide(getAlertHost(this)); }

  show(): void { show(getAlertHost(this)); }

  toggle(): void { toggle(getAlertHost(this)); }

  /** Reopens the most recently dismissed alert; returns it. */
  restoreLast(): WarAlert | undefined {
    const last = dismissedHistory.pop();
    last?.show();
    return last;
  }

  protected effectiveDuration(): number { return getEffectiveDuration(getAlertHost(this)); }

  protected armTimer(): void { applyArmTimer(getAlertHost(this)); }

  protected runTimer(): void { handleTimer(getAlertHost(this)); }

  protected syncPause(): void { syncPause(getAlertHost(this)); }

  protected readonly onEnter = (): void => handleEnter(getAlertHost(this));

  protected readonly onLeave = (): void => handleLeave(getAlertHost(this));

  protected readonly onFocusIn = (): void => handleFocusIn(getAlertHost(this));

  protected readonly onFocusOut = (): void => handleFocusOut(getAlertHost(this));

  protected setLifecycle(next: 'closed' | 'entering' | 'open' | 'exiting'): void { setLifecycle(getAlertHost(this), next); }
}
