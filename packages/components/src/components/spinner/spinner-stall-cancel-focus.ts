import type { PropertyValues } from 'lit';
import { clamp } from '../../base/variants.js';
import { DEFAULT_ANNOUNCE_INTERVAL_MS,milestoneFor } from './spinner-a11y.js';
import type { SpinnerHost } from './spinner-host.js';
import type { WarSpinnerStallDetail } from './spinner-reliability.js';
import type { WarSpinnerCancelDetail } from './spinner-types.js';
import { labelText } from './spinner-messages-render-state.js';
import { completionMessage } from './spinner-role-semantics.js';
import { setTimer, clearTimer } from './spinner-timers-escalation.js';

/** Executes listenForEscape for WarSpinner. */
export function listenForEscape(host: SpinnerHost, enabled: boolean): void {
  if (enabled) {
    if (host.escapeDocument) return;
    host.escapeDocument = host.ownerDocument;
    host.escapeDocument.addEventListener('keydown', host.handleKeydown, {
      capture: true,
    });
  } else if (host.escapeDocument) {
    host.escapeDocument.removeEventListener('keydown', host.handleKeydown, {
      capture: true,
    });
    host.escapeDocument = undefined;
  }
}

/** Executes deepActiveElement for WarSpinner. */
export function deepActiveElement(host: SpinnerHost, doc: Document): HTMLElement | undefined {
  let active: Element | null = doc.activeElement;
  while (active?.shadowRoot?.activeElement)
    active = active.shadowRoot.activeElement;
  return active instanceof HTMLElement ? active : undefined;
}

/** Executes syncFocus for WarSpinner. */
export function syncFocus(host: SpinnerHost, changed: PropertyValues): void {
  if (!changed.has('presented')) return;
  if (host.presented) {
    const active = deepActiveElement(host, host.ownerDocument);
    host.trigger =
      active && !host.contains(active) && active !== host.ownerDocument.body
        ? active
        : undefined;
    host.restoreAfterCancel = false;
    return;
  }
  const trigger = host.trigger;
  const restore = host.restoreAfterCancel;
  host.trigger = undefined;
  host.restoreAfterCancel = false;
  if (restore && trigger?.isConnected) trigger.focus();
}

/** Computes announces for WarSpinner. */
export function announces(host: SpinnerHost): boolean {
  return host.announce && !host.decorative && host.size !== 'xs';
}

/** Executes syncAnnounce for WarSpinner. */
export function syncAnnounce(host: SpinnerHost): void {
  if (!host.announces || host.pageHidden) {
    host.announcer.dispose();
    if (!host.announces) {
      host.startSpoken = false;
      host.milestoneSpoken = 0;
      host.completionSpoken = false;
    }
    return;
  }
  const interval = clamp(
    host.announceIntervalMs,
    0,
    600000,
    DEFAULT_ANNOUNCE_INTERVAL_MS,
  );
  const complete = (): void => {
    if (host.completionSpoken) return;
    host.completionSpoken = true;
    host.announcer.sayNow(completionMessage(host));
  };
  if (!host.presented || !host.spinning) {
    const wasPending = host.announcer.startPending;
    host.announcer.cancelStart();
    if (!host.presented && host.startSpoken && !wasPending) complete();
    host.startSpoken = false;
    host.milestoneSpoken = 0;
    return;
  }
  if (!host.startSpoken) {
    host.startSpoken = true;
    host.completionSpoken = false;
    host.milestoneSpoken = 0;
    host.announcer.scheduleStart(
      labelText(host) || host.strings.loadingLabel,
      interval,
    );
  }
  if (!host.isProgress || host.completionSpoken) return;
  const percent = host.fraction * 100;
  if (percent >= 100) {
    complete();
    return;
  }
  const step = milestoneFor(percent);
  if (step > host.milestoneSpoken) {
    host.milestoneSpoken = step;
    host.announcer.say(host.ariaValueText, interval);
  }
}

/** Executes syncStallTimer for WarSpinner. */
export function syncStallTimer(host: SpinnerHost, changed?: PropertyValues): void {
  const timeout = host.stallTimeoutMs;
  const enabled =
    typeof timeout === 'number' &&
    Number.isFinite(timeout) &&
    timeout > 0 &&
    host.spinning &&
    host.presented &&
    !host.paused &&
    host.resolvedOutcome === undefined &&
    host.isConnected;
  if (!enabled) {
    updateStallTimer(host);
    return;
  }
  if (host.pageHidden) {
    toggleStallTimer(host, timeout);
    return;
  }
  const currentValue = host.isProgress ? host.resolvedValue : undefined;
  const valueAdvanced =
    currentValue !== undefined &&
    host.lastStallValue !== undefined &&
    currentValue !== host.lastStallValue;
  host.lastStallValue = currentValue;
  if (valueAdvanced || changed?.has('stallTimeoutMs')) {
    host.stallFired = false;
    host.stallRemainingMs = undefined;
    clearTimer(host, 'stall');
  }
  if (host.stallFired || host.timers.has('stall')) return;
  const delay = host.stallRemainingMs ?? timeout;
  host.stallStartedAt = Date.now();
  host.stallRemainingMs = delay;
  applyStallTimer(host, delay, timeout);
}

/** Clears the stall timer and its bookkeeping when stall detection is off. */
function updateStallTimer(host: SpinnerHost): void {
  clearTimer(host, 'stall');
  host.stallStartedAt = undefined;
  host.stallRemainingMs = undefined;
  host.stallFired = false;
  host.lastStallValue = undefined;
}

/** Stores the remaining stall time and stops the timer while the page is hidden. */
function toggleStallTimer(host: SpinnerHost, timeout: number): void {
  if (host.timers.has('stall') && host.stallStartedAt !== undefined) {
    const base = host.stallRemainingMs ?? timeout;
    host.stallRemainingMs = Math.max(
      0,
      base - (Date.now() - host.stallStartedAt),
    );
    clearTimer(host, 'stall');
  }
}

/** Starts the stall timer that emits the stall event when it fires. */
function applyStallTimer(host: SpinnerHost, delay: number, timeout: number): void {
  setTimer(host, 'stall', delay, () => {
    host.stallStartedAt = undefined;
    host.stallRemainingMs = undefined;
    host.stallFired = true;
    const elapsedMs =
      host.activeSince !== undefined
        ? Math.max(0, Date.now() - host.activeSince)
        : timeout;
    host.emit<WarSpinnerStallDetail>('spinner-stall', {
      elapsedMs,
      value: host.isProgress ? host.resolvedValue : undefined,
    });
  });
}

/** Handles handleCancel callback for WarSpinner. */
export function handleCancel(host: SpinnerHost): void {
  if (!host.cancelVisible || host.cancelSent) return;
  host.cancelSent = true;
  host.restoreAfterCancel = true;
  host.emit<WarSpinnerCancelDetail>('cancel', {
    elapsed:
      host.activeSince === undefined ? 0 : Date.now() - host.activeSince,
  });
}

/** Handles handleKeydown callback for WarSpinner. */
export function handleKeydown(host: SpinnerHost, event: KeyboardEvent): void {
  if (event.key !== 'Escape' || event.defaultPrevented) return;
  if (!host.cancelVisible || host.cancelSent) return;
  event.preventDefault();
  event.stopPropagation();
  host.handleCancel();
}
