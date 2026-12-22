import type { PropertyValues } from 'lit';
import type { WarSpinnerEscalationStep } from './spinner-control.js';
import { DEFAULT_ESCALATION_STEPS,normalizeSteps } from './spinner-control.js';
import type { SpinnerHost } from './spinner-host.js';
import { sanitizeMs } from './spinner-overlay.js';

/** Executes setTimer for WarSpinner. */
export function setTimer(host: SpinnerHost, name: string, delay: number, run: () => void): void {
  clearTimer(host, name);
  host.timers.set(
    name,
    setTimeout(() => {
      host.timers.delete(name);
      run();
    }, delay),
  );
}

/** Executes clearTimer for WarSpinner. */
export function clearTimer(host: SpinnerHost, name: string): void {
  const id = host.timers.get(name);
  if (id !== undefined) clearTimeout(id);
  host.timers.delete(name);
}

/** Executes clearTimers for WarSpinner. */
export function clearTimers(host: SpinnerHost): void {
  for (const id of host.timers.values()) clearTimeout(id);
  host.timers.clear();
}

/** Executes resetEscalation for WarSpinner. */
export function resetEscalation(host: SpinnerHost): void {
  host.firedSteps.clear();
  host.timeoutFired = false;
  host.escalationIndex = -1;
}

/** Computes getResolvedSteps for WarSpinner. */
export function getResolvedSteps(host: SpinnerHost): WarSpinnerEscalationStep[] {
  if (!host.escalation) return [];
  if (host.escalationSteps !== undefined && host.escalationSteps !== null)
    return normalizeSteps(host.escalationSteps);
  const hints = [host.strings?.patienceHint, host.strings?.delayHint];
  return DEFAULT_ESCALATION_STEPS.map((step, index) => ({
    after: step.after,
    message: hints[index] ?? step.message ?? '',
  }));
}

/** Computes escalationMessage for WarSpinner. */
export function getEscalationMessage(host: SpinnerHost): string {
  const steps = getResolvedSteps(host);
  for (let index = Math.min(host.escalationIndex, steps.length - 1); index >= 0; index -= 1) {
    const message = steps[index]?.message;
    if (message) return message;
  }
  return '';
}

/** Executes syncSchedule for WarSpinner. */
export function syncSchedule(host: SpinnerHost): void {
  for (const name of [...host.timers.keys()])
    if (name === 'timeout' || name.startsWith('esc:')) clearTimer(host, name);
  if (
    !host.presented ||
    !host.isConnected ||
    host.pageHidden ||
    host.activeSince === undefined
  )
    return;
  const since = host.activeSince;
  const elapsed = (): number => Date.now() - since;
  if (
    typeof host.timeout === 'number' &&
    host.timeout > 0 &&
    Number.isFinite(host.timeout) &&
    !host.timeoutFired
  ) {
    setTimer(host, 'timeout', Math.max(0, host.timeout - elapsed()), () => {
      host.timeoutFired = true;
      host.emit('timeout', { reason: 'timeout', elapsed: elapsed() });
    });
  }
  getResolvedSteps(host).forEach((step, index) => {
    if (host.firedSteps.has(step)) return;
    setTimer(host, `esc:${index}`, Math.max(0, step.after - elapsed()), () => {
      host.firedSteps.add(step);
      host.escalationIndex = Math.max(host.escalationIndex, index);
      host.emit('escalate', {
        step,
        index,
        elapsed: elapsed(),
        message: step.message,
      });
    });
  });
}

/** Executes syncGate for WarSpinner. */
export function syncGate(host: SpinnerHost): void {
  if (!host.isConnected) return;
  const delay = host.resolvedOutcome === undefined ? sanitizeMs(host.delay) : 0;
  host.gate.request(host.requested, delay, sanitizeMs(host.minDuration));
}

/** Computes cancelVisible for WarSpinner. */
export function cancelVisible(host: SpinnerHost): boolean {
  return (
    host.presented &&
    host.cancelable &&
    (sanitizeMs(host.cancelDelay) <= 0 || host.cancelReady)
  );
}

/** Executes syncCancel for WarSpinner. */
export function syncCancel(host: SpinnerHost, changed: PropertyValues): void {
  if (
    !changed.has('presented') &&
    !changed.has('cancelable') &&
    !changed.has('cancelDelay')
  )
    return;
  clearTimer(host, 'cancel');
  if (host.cancelReady) host.cancelReady = false;
  if (!host.presented && host.cancelSent) host.cancelSent = false;
  const delay = sanitizeMs(host.cancelDelay);
  if (host.presented && host.cancelable && delay > 0)
    setTimer(host, 'cancel', delay, () => {
      host.cancelReady = true;
    });
}

/** Executes syncSlowHint for WarSpinner. */
export function syncSlowHint(host: SpinnerHost, changed?: PropertyValues): void {
  const after = host.showElapsedAfterMs;
  const enabled =
    typeof after === 'number' &&
    Number.isFinite(after) &&
    after >= 0 &&
    host.spinning &&
    host.presented &&
    host.isConnected;
  if (!enabled) {
    clearTimer(host, 'slow-hint');
    host.slowHintStartedAt = undefined;
    host.slowHintRemainingMs = undefined;
    if (host.slowHintShown) host.slowHintShown = false;
    return;
  }
  if (host.slowHintShown) {
    if (changed?.has('showElapsedAfterMs')) {
      host.slowHintShown = false;
      host.slowHintRemainingMs = undefined;
    } else {
      return;
    }
  }
  if (host.pageHidden) {
    if (host.timers.has('slow-hint') && host.slowHintStartedAt !== undefined) {
      const base = host.slowHintRemainingMs ?? after;
      host.slowHintRemainingMs = Math.max(
        0,
        base - (Date.now() - host.slowHintStartedAt),
      );
      clearTimer(host, 'slow-hint');
    }
    return;
  }
  if (changed?.has('showElapsedAfterMs')) {
    host.slowHintRemainingMs = undefined;
    clearTimer(host, 'slow-hint');
  }
  if (!host.timers.has('slow-hint')) {
    const delay = host.slowHintRemainingMs ?? after;
    host.slowHintStartedAt = Date.now();
    host.slowHintRemainingMs = delay;
    setTimer(host, 'slow-hint', delay, () => {
      host.slowHintStartedAt = undefined;
      host.slowHintRemainingMs = undefined;
      host.slowHintShown = true;
    });
  }
}

export { getResolvedSteps as resolvedSteps };
