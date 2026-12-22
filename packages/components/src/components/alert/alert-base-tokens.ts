import { getAccessibilitySnapshot, getFocusables, handleKeyDown, handleCompositionStart, handleCompositionEnd, focusOnOpen, focusOnClose } from './alert-accessibility.js';
import { getAlertHost } from './alert-host.js';
import { applyBrandTokens, getInspectTokens, formatNumber, formatDate, getLocale, syncTokens, getPartTestId } from './alert-theming.js';
import { applyReleaseResources } from './alert-observers.js';
import { renderBody } from './alert-render.js';
import { getState, close, closeHide, renderValue, toggle, setLifecycle } from './alert-visibility.js';
import { getRemainingTime, getEffectiveDuration } from './alert-timer.js';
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

  /** Locale. */
  protected get locale(): string { return getLocale(getAlertHost(this)); }

  /** Syncs tokens. */
  protected syncTokens(): void { syncTokens(getAlertHost(this)); }

  /** Test id for a part, or undefined when test ids are off or stripped. */
  protected partTestId(suffix: string): string | undefined { return getPartTestId(getAlertHost(this), suffix); }

  /** Returns `true` when the key was used. */
  protected readonly onKeyDown = (event: KeyboardEvent): void => handleKeyDown(getAlertHost(this), event);

  protected readonly onCompositionStart = (): void => handleCompositionStart(getAlertHost(this));

  protected readonly onCompositionEnd = (): void => handleCompositionEnd(getAlertHost(this));

  /** Remembers the focused element and moves focus into the alert when `autoFocus` is set. */
  protected focusOnOpen(): void { focusOnOpen(getAlertHost(this)); }

  protected focusOnClose(): void { focusOnClose(getAlertHost(this)); }

  /** Releases timers, listeners and feature resources on disconnect. */
  protected releaseResources(): void { applyReleaseResources(getAlertHost(this)); }

  /** Renders the body: busy overlay, load status, iframe and the content slots. */
  protected renderBody() { return renderBody(getAlertHost(this)); }

  /** `closed`, `entering`, `open` or `exiting`. */
  get state(): 'closed' | 'entering' | 'open' | 'exiting' { return getState(getAlertHost(this)); }

  /** Milliseconds left before auto-close (0 when no timer runs). */
  get remainingTime(): number { return getRemainingTime(getAlertHost(this)); }

  /** Alerts dismissed in this page, newest last (capped by `historySize`). */
  get history(): readonly WarAlert[] {
    return [...dismissedHistory];
  }

  /** Closes the alert (alias of `dismiss()`). */
  close(): boolean { return close(getAlertHost(this)); }

  hide(): boolean { return closeHide(getAlertHost(this)); }

  show(): void { renderValue(getAlertHost(this)); }

  toggle(): void { toggle(getAlertHost(this)); }

  /** Reopens the most recently dismissed alert; returns it. */
  restoreLast(): WarAlert | undefined {
    const last = dismissedHistory.pop();
    last?.show();
    return last;
  }

  protected effectiveDuration(): number { return getEffectiveDuration(getAlertHost(this)); }

  protected setLifecycle(next: 'closed' | 'entering' | 'open' | 'exiting'): void { setLifecycle(getAlertHost(this), next); }
}
