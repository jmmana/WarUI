import { WarUITestMode } from '../../base/dev-warn.js';
import type { WarBottomSheetReason, WarBottomSheetOutcome, WarBottomSheetResult, WarBottomSheetLifecycleDetail, WarBottomSheetOpenChangeDetail } from './sheet-types.js';
import type { BottomSheetHost } from './sheet-host.js';

/** Races pending before-open/before-close promises against request abortion. */
function awaitSheetRequest(host: BottomSheetHost, next: boolean, reason: WarBottomSheetReason, source: 'method' | 'user' | 'prop', waits: Promise<unknown>[], outcome: (part?: Partial<WarBottomSheetOutcome>) => WarBottomSheetOutcome, cancel: () => WarBottomSheetOutcome): Promise<WarBottomSheetOutcome> {
  if (waits.length === 0) return host.applyValue(next, reason, source);
  let abort = (): void => {};
  const aborted = new Promise<'aborted'>((resolve) => {
    abort = () => resolve('aborted');
  });
  const settled = Promise.all(waits).then(
    (values) => !values.includes(false),
    () => false,
  );
  host.setAttribute('data-pending', '');
  const promise = Promise.race([settled, aborted]).then((value) => {
    if (value === 'aborted') return outcome({ interrupted: true });
    host.pendingRequest = null;
    host.removeAttribute('data-pending');
    return value ? host.applyValue(next, reason, source) : cancel();
  });
  host.pendingRequest = { next, promise, abort };
  return promise;
}

/** Executes request for WarBottomSheet. */
export function request(host: BottomSheetHost, next: boolean, reason: WarBottomSheetReason, source: 'method' | 'user' | 'prop',): Promise<WarBottomSheetOutcome> {
  const outcome = (part: Partial<WarBottomSheetOutcome> = {}) => ({
    completed: false,
    cancelled: false,
    interrupted: false,
    reason,
    ...part,
  });
  if (host.pendingRequest?.next === next) return host.pendingRequest.promise;
  if (host.pendingRequest) {
    host.pendingRequest.abort();
    host.pendingRequest = null;
  }
  if (next === host.isTarget) return host.current ?? Promise.resolve(outcome());
  const cancel = (): WarBottomSheetOutcome => {
    if (source === 'prop') host.open = host.isTarget;
    if (!next) host.result = { cancelled: true, value: undefined };
    if (host.isTarget) host.applyRest(true);
    return outcome({ cancelled: true });
  };
  if (!next && source === 'user' && host.pending && !host.pendingCancelable) {
    host.emit<WarBottomSheetLifecycleDetail>('dismiss-attempt', { reason });
    return Promise.resolve(cancel());
  }
  const waits: Promise<unknown>[] = [];
  const allowed = host.emit<WarBottomSheetLifecycleDetail>(
    next ? 'before-open' : 'before-close',
    { reason, waitUntil: (promise) => void waits.push(promise) },
    { cancelable: true },
  );
  if (!allowed) return Promise.resolve(cancel());
  if (!next && reason !== 'complete') {
    if (host.beforeClose) {
      const answer = host.beforeClose(reason);
      if (answer === false) return Promise.resolve(cancel());
      if (answer !== true) waits.push(Promise.resolve(answer));
    } else if (host.dirty && source === 'user') {
      host.confirming = reason;
      host.requestUpdate();
      return Promise.resolve(cancel());
    }
  }
  return awaitSheetRequest(host, next, reason, source, waits, outcome, cancel);
}

/** Initializes session state and initial snap point when opening from closed. */
function resetSheetSession(host: BottomSheetHost, next: boolean, wasClosed: boolean): void {
  if (next) {
    if (wasClosed) {
      host.returnFocus = host.ownerDocument
        .activeElement as HTMLElement | null;
      host.session += 1;
      host.result = { cancelled: true, value: undefined };
      host.isExpired = false;
      host.confirming = null;
      host.panelHistory = [];
      host.signature = '';
      host.snapPoint = host.getInitialSnap();
    }
  }
}

/** Executes commit for WarBottomSheet. */
export function commit(host: BottomSheetHost, next: boolean, reason: WarBottomSheetReason, source: 'method' | 'user' | 'prop',): Promise<WarBottomSheetOutcome> {
  const outcome = (part: Partial<WarBottomSheetOutcome> = {}) => ({
    completed: false,
    cancelled: false,
    interrupted: false,
    reason,
    ...part,
  });
  if (source !== 'prop') {
    host.emit<WarBottomSheetOpenChangeDetail>('open-change', {
      open: next,
      reason,
    });
    // Controlled: only the owner's `open` value moves the sheet.
    if (host.controlled && host.open !== next) {
      host.asked = { next, reason };
      if (host.isTarget) host.applyRest(true);
      return new Promise((resolve) =>
        setTimeout(() =>
          resolve(
            host.isTarget === next
              ? (host.current ?? outcome({ completed: true }))
              : outcome(),
          ),
        ),
      );
    }
  }
  host.asked = null;
  host.settleCurrent?.({ interrupted: true });
  const wasClosed = host.phase === 'closed';
  host.isTarget = next;
  host.open = next;
  resetSheetSession(host, next, wasClosed);
  const token = ++host.token;
  const promise = new Promise<WarBottomSheetOutcome>((resolve) => {
    host.settleCurrent = (part) => {
      host.settleCurrent = null;
      host.current = null;
      resolve(outcome(part));
    };
  });
  host.current = promise;
  void host.applyTransition(next, reason, token, wasClosed);
  return promise;
}

/** Finalizes open or close phase after transition duration elapses. */
async function completeSheetTransition(host: BottomSheetHost, next: boolean, reason: WarBottomSheetReason, token: number): Promise<void> {
  host.setPhase(next ? 'open' : 'closed');
  await host.updateComplete;
  if (token !== host.token) return;
  host.syncDialog();
  if (next) {
    host.applyScroll();
    host.handleBodyScroll();
    host.applyDiagnose();
  } else {
    host.applyDisengage();
    host.applyTriggerFocus();
    if (host.unmountOnClose) host.applyDestroyContent();
    const done: WarBottomSheetResult = {
      ...host.result,
      getSessionId: host.session,
      reason,
    };
    for (const resolve of host.resultWaiters.splice(0)) resolve(done);
  }
  host.emit<WarBottomSheetLifecycleDetail>(
    next ? 'after-open' : 'after-close',
    { reason },
  );
  host.settleCurrent?.({ completed: true });
}

/** Executes transition for WarBottomSheet. */
export async function transition(host: BottomSheetHost, next: boolean, reason: WarBottomSheetReason, token: number, wasClosed: boolean,): Promise<void> {
  const instant =
    reason === 'initial' ||
    WarUITestMode.instantTransitions ||
    host.isReducedMotion;
  host.toggleAttribute('data-instant', instant);
  host.setPhase(next ? 'opening' : 'closing');
  host.emit<WarBottomSheetLifecycleDetail>(next ? 'opening' : 'closing', {
    reason,
  });
  if (next) {
    host.applyContent();
    if (wasClosed) {
      host.applyEngage();
      host.applyArm();
    }
  }
  await host.updateComplete;
  if (token !== host.token) return;
  host.syncDialog();
  const root = host.renderRoot.querySelector<HTMLElement>('.root');
  const panel = host.surface;
  if (next) host.applyLayout();
  // Force a style flush so the transition starts from the current position.
  void panel?.offsetWidth;
  root?.toggleAttribute('data-visible', next);
  if (next && wasClosed) host.focusInitial();
  const duration =
    instant || !panel
      ? 0
      : parseFloat(getComputedStyle(panel).transitionDuration) * 1000 || 0;
  if (duration > 0)
    await new Promise((resolve) => setTimeout(resolve, duration));
  else await Promise.resolve();
  if (token !== host.token) return;
  await completeSheetTransition(host, next, reason, token);
}
