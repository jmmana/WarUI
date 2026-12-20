import { enumOr } from '../../base/variants.js';
import { OUTCOMES } from './spinner-constants.js';
import type { SpinnerHost } from './spinner-host.js';
import type { WarSpinnerHandle,WarSpinnerPlacement } from './spinner-overlay.js';
import { ANCHOR_PLACEMENTS } from './spinner-overlay.js';
import { normalizeSpinnerMode } from './spinner-reliability.js';
import type { LayerMode,WarSpinnerOutcome,WarSpinnerSettled } from './spinner-types.js';

/** Computes running for WarSpinner. */
export function running(host: SpinnerHost): boolean {
  return host.presented && host.spinning && !host.paused;
}

/** Executes hasWrappedContent for WarSpinner. */
export function hasWrappedContent(host: SpinnerHost): boolean {
  return Array.from(host.childNodes).some((node) =>
    node.nodeType === 1
      ? !(node as Element).hasAttribute('slot') ||
        (node as Element).getAttribute('slot') === ''
      : node.nodeType === 3 && (node.textContent ?? '').trim() !== '',
  );
}

/** Computes resolvedMode for WarSpinner. */
export function resolvedMode(host: SpinnerHost): 'inline' | 'overlay' | 'fullscreen' {
  const explicit = normalizeSpinnerMode(host.mode);
  if (host.fullscreen || explicit === 'fullscreen') return 'fullscreen';
  if (host.overlay || explicit === 'overlay') return 'overlay';
  return 'inline';
}

/** Computes layerMode for WarSpinner. */
export function layerMode(host: SpinnerHost): LayerMode | undefined {
  const explicit = normalizeSpinnerMode(host.mode);
  if (host.fullscreen || explicit === 'fullscreen') return 'fullscreen';
  if (host.buttonMode) return undefined;
  if (host.hasWrappedContent()) return 'wrap';
  return host.overlay || explicit === 'overlay' ? 'overlay' : undefined;
}

/** Computes hasAnchor for WarSpinner. */
export function hasAnchor(host: SpinnerHost): boolean {
  if (host.anchor instanceof Element) return true;
  return typeof host.anchor === 'string' && host.anchor.trim() !== '';
}

/** Computes resolvedPlacement for WarSpinner. */
export function resolvedPlacement(host: SpinnerHost): WarSpinnerPlacement {
  return enumOr(host.placement, ANCHOR_PLACEMENTS, 'center');
}

/** Computes visible for WarSpinner. */
export function visible(host: SpinnerHost): boolean {
  return host.presented;
}

/** Computes requested for WarSpinner. */
export function requested(host: SpinnerHost): boolean {
  if (host.hasAnchor && !host.anchorAvailable) return false;
  if (host.holds.count > 0) return true;
  if (host.overlay || host.fullscreen || host.hasWrappedContent() || host.buttonMode)
    return host.loading;
  if (normalizeSpinnerMode(host.mode) !== 'inline')
    return host.loading || (host.active !== false && host.spinning);
  return host.active !== false;
}

/** Computes count for WarSpinner. */
export function count(host: SpinnerHost): number {
  return host.holds.count;
}

/** Executes acquire for WarSpinner. */
export function acquire(host: SpinnerHost): WarSpinnerHandle {
  return host.holds.acquire();
}

/** Executes release for WarSpinner. */
export function release(host: SpinnerHost, handle?: WarSpinnerHandle): boolean {
  return host.holds.release(handle);
}

/** Executes show for WarSpinner. */
export function show(host: SpinnerHost, reason = 'api'): Promise<void> {
  if (host.overlay || host.fullscreen || host.hasWrappedContent() || host.buttonMode) {
    host.loading = true;
    if (!host.presented) host.nextReason = reason;
  } else if (normalizeSpinnerMode(host.mode) !== 'inline') {
    if (!host.presented) host.nextReason = reason;
    host.active = true;
    host.spinning = true;
  } else if (!host.active) {
    host.nextReason = reason;
    host.active = true;
  }
  return host.updateComplete.then(() => undefined);
}

/** Executes hide for WarSpinner. */
export function hide(host: SpinnerHost, reason = 'api'): Promise<void> {
  host.clearOutcomeState();
  if (host.overlay || host.fullscreen || host.hasWrappedContent() || host.buttonMode) {
    host.loading = false;
    if (host.presented) host.nextReason = reason;
  } else if (normalizeSpinnerMode(host.mode) !== 'inline') {
    if (host.presented) host.nextReason = reason;
    host.loading = false;
    host.active = false;
  } else if (host.active) {
    host.nextReason = reason;
    host.active = false;
  }
  return host.updateComplete.then(() => undefined);
}

/** Executes pause for WarSpinner. */
export function pause(host: SpinnerHost): void {
  host.paused = true;
}

/** Executes resume for WarSpinner. */
export function resume(host: SpinnerHost): void {
  host.paused = false;
}

/** Computes settled for WarSpinner. */
export function settled(host: SpinnerHost): WarSpinnerSettled | undefined {
  return host.lastSettled;
}

/** Computes pending for WarSpinner. */
export function pending(host: SpinnerHost): number {
  return host.pendingPromises;
}

/** Executes trackPromise for WarSpinner. */
export function trackPromise<T>(host: SpinnerHost, promise: PromiseLike<T>): Promise<T> {
  host.pendingPromises += 1;
  host.clearOutcomeState();
  if (host.layerMode !== undefined || host.buttonMode) {
    if (!host.loading) {
      host.nextReason = 'track';
      host.loading = true;
    }
  } else if (!host.active) {
    host.nextReason = 'track';
    host.active = true;
  }
  const wrapped = Promise.resolve(promise);
  wrapped.then(
    (value) => host.finishTracked({ status: 'fulfilled', value }),
    (reason: unknown) => host.finishTracked({ status: 'rejected', reason }),
  );
  return wrapped;
}

/** Executes finishTracked for WarSpinner. */
export function finishTracked(host: SpinnerHost, result: WarSpinnerSettled): void {
  host.pendingPromises = Math.max(0, host.pendingPromises - 1);
  host.lastSettled = result;
  if (result.status === 'rejected') host.batchFailed = true;
  host.revision += 1;
  host.emit('settle', { result, pending: host.pendingPromises });
  if (host.pendingPromises > 0) return;
  const failed = host.batchFailed;
  host.batchFailed = false;
  if (host.trackOutcome)
    void host.showOutcome(failed ? 'error' : 'success');
  else void host.hide('settled');
}

/** Executes showOutcome for WarSpinner. */
export function showOutcome(host: SpinnerHost, outcome: WarSpinnerOutcome, message?: string): Promise<void> {
  const kind = enumOr(outcome, OUTCOMES, undefined);
  if (kind === undefined) return host.updateComplete.then(() => undefined);
  host.outcomeMessage = message;
  host.outcome = kind;
  host.outcomeStamp += 1;
  if (kind === 'success') host.attempts = 0;
  if (!host.active) {
    host.nextReason = 'outcome';
    host.active = true;
  }
  return host.updateComplete.then(() => undefined);
}

/** Executes dismissOutcome for WarSpinner. */
export function dismissOutcome(host: SpinnerHost): Promise<void> {
  return host.hide('dismiss');
}

/** Executes clearOutcomeState for WarSpinner. */
export function clearOutcomeState(host: SpinnerHost): void {
  host.clearTimer('outcome');
  if (host.outcome) host.outcome = undefined;
  if (host.outcomeMessage !== undefined) host.outcomeMessage = undefined;
}
