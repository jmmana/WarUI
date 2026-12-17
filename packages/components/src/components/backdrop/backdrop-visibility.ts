import type * as Portal from './features/portal.js';
import { enumOr } from '../../base/variants.js';
import { applyInert } from './backdrop-integration.js';
import { lockScroll } from './backdrop-interaction.js';
import { MAX_DELAY, WAR_BACKDROP_CAUSES, parseMs } from './backdrop-values.js';
import { joinStack, leaveStack, stackPosition, stackSize } from './backdrop-stack.js';
import type { WarBackdropCause, WarBackdropState } from './backdrop-types.js';
import type { BackdropHost } from './backdrop-host.js';
import { getBackdropInternals } from './backdrop-internals.js';
import type { WarBackdrop } from './war-backdrop.js';
import { adaptive, handoff, stepTour } from './backdrop-events.js';
import { t, say, note } from './backdrop-locale.js';
import { pending, statusOpen, statusClose, container, measure } from './backdrop-status.js';
import { motionMs, settle } from './backdrop-motion.js';

/** Computes state for WarBackdrop. */
export function state(host: BackdropHost): WarBackdropState {
  return host.phase;
}

/** Computes visible for WarBackdrop. */
export function visible(host: BackdropHost): boolean {
  return (
    host.phase === 'opening' ||
    host.phase === 'open' ||
    host.phase === 'closing'
  );
}

/** Computes scope for WarBackdrop. */
export function scope(host: BackdropHost): 'page' | 'container' {
  return container(host) ? 'container' : 'page';
}

/** Executes show for WarBackdrop. */
export function show(host: BackdropHost): Promise<boolean> {
  return request(host, true, 'method');
}

/** Executes hide for WarBackdrop. */
export function hide(host: BackdropHost, cause?: WarBackdropCause): Promise<boolean> {
  return request(host, false, enumOr(cause, WAR_BACKDROP_CAUSES, 'method'));
}

/** Executes refresh for WarBackdrop. */
export function refresh(host: BackdropHost): void {
  measure(host);
}

/** Executes request for WarBackdrop. */
export function request(host: BackdropHost, want: boolean, cause: WarBackdropCause): Promise<boolean> {
  const internals = getBackdropInternals(host);
  const result = new Promise<boolean>((resolve) =>
    internals.waiters.push({ want, resolve }),
  );
  internals.wanted = want;
  host.open = want;
  if (!host.isConnected) {
    if (!want) settle(host, false, true);
    return result;
  }
  if (want) wantOpen(host, cause);
  else wantClose(host, cause);
  return result;
}

/** Executes wantOpen for WarBackdrop. */
export function wantOpen(host: BackdropHost, cause: WarBackdropCause): void {
  const internals = getBackdropInternals(host);
  clearTimeout(internals.minTimer);
  internals.minTimer = undefined;
  settle(host, false, false);
  if (host.phase === 'open') settle(host, true, true);
  if (host.phase === 'closing') {
    clearTimeout(internals.timer);
    internals.shownAt = Date.now();
    joinStack(host);
    enter(host, 'opening', cause);
  } else if (host.phase === 'hidden') {
    const delay = parseMs(host.delay, 0, MAX_DELAY);
    if (delay === 0) begin(host, cause);
    else {
      host.phase = 'pending';
      internals.timer = setTimeout(() => begin(host, cause), delay);
    }
  }
}

/** Executes wantClose for WarBackdrop. */
export function wantClose(host: BackdropHost, cause: WarBackdropCause): void {
  const internals = getBackdropInternals(host);
  if (host.phase === 'pending') {
    clearTimeout(internals.timer);
    host.phase = 'hidden';
    settle(host, true, false);
    settle(host, false, true);
    return;
  }
  if (host.phase !== 'opening' && host.phase !== 'open') {
    if (host.phase === 'hidden') settle(host, false, true);
    return;
  }
  clearTimeout(internals.minTimer);
  const minimum = parseMs(host.minDuration, 0, MAX_DELAY);
  const wait = internals.shownAt + minimum - Date.now();
  if (wait > 0) internals.minTimer = setTimeout(() => end(host, cause), wait);
  else end(host, cause);
}

/** Executes begin for WarBackdrop. */
export function begin(host: BackdropHost, cause: WarBackdropCause): void {
  const internals = getBackdropInternals(host);
  if (!host.emit('show', { cause }, { cancelable: true })) {
    host.phase = 'hidden';
    internals.wanted = false;
    host.open = false;
    settle(host, true, false);
    return;
  }
  internals.shownAt = Date.now();
  joinStack(host);
  enter(host, 'opening', cause);
}

/** Executes end for WarBackdrop. */
export function end(host: BackdropHost, cause: WarBackdropCause): void {
  const internals = getBackdropInternals(host);
  internals.minTimer = undefined;
  if (!host.emit('hide', { cause }, { cancelable: true })) {
    internals.wanted = true;
    host.open = true;
    settle(host, false, false);
    return;
  }
  internals.lastPosition = Math.max(stackPosition(host), 0);
  leaveStack(host);
  enter(host, 'closing', cause);
}

/** Runs the side effects of starting to open or close. */
function prepareTransition(host: BackdropHost, phase: 'opening' | 'closing'): void {
  const internals = getBackdropInternals(host);
  if (phase === 'opening') {
    internals.origin = host.ownerDocument.activeElement;
    if (host.lockScroll && !host.passive && !internals.release)
      internals.release = lockScroll(host.ownerDocument);
    statusOpen(host);
    adaptive(host);
    if (host.tour?.length) stepTour(host, host.tourStep);
    if (host.portal) moveToBody(host);
    if (host.inertPage || host.modal)
      internals.restoreInert ??= applyInert(host, host.inertScope);
  } else {
    internals.restoreInert?.();
    internals.restoreInert = undefined;
    unlock(host);
    statusClose(host);
  }
}

/** Completes an opening transition. */
function finishOpening(host: BackdropHost, cause: WarBackdropCause): void {
  host.phase = 'open';
  host.emit('shown', { cause });
  note(host, t(host, 'backdropShown').toLowerCase());
  if (host.verbosity === 'verbose') say(host, t(host, 'backdropShown'));
  host.emit('use', { kind: 'show', cause, at: Date.now() });
  handoff(host);
  settle(host, true, true);
}

/** Restores focus to the origin element or the fallback selector. */
function restoreFocus(host: BackdropHost, cause: WarBackdropCause, origin: Element | null): void {
  if (
    cause !== 'property' &&
    origin instanceof HTMLElement &&
    origin.isConnected &&
    origin !== host.ownerDocument.body
  )
    origin.focus();
  else if (host.focusFallback) {
    try {
      host.ownerDocument
        .querySelector<HTMLElement>(host.focusFallback)
        ?.focus();
    } catch {
      /* invalid selector: leave focus alone */
    }
  }
}

/** Completes a closing transition. */
function finishClosing(host: BackdropHost, cause: WarBackdropCause): void {
  const internals = getBackdropInternals(host);
  host.phase = 'hidden';
  const origin = internals.origin;
  internals.origin = null;
  restoreFocus(host, cause, origin);
  host.emit('hidden', { cause });
  note(host, t(host, 'backdropHidden').toLowerCase());
  if (host.verbosity === 'verbose') say(host, t(host, 'backdropHidden'));
  host.emit('use', { kind: 'hide', cause, at: Date.now() });
  moveBack(host);
  settle(host, false, true);
}

/** Moves the backdrop into an opening or closing phase. */
export function enter(host: BackdropHost, phase: 'opening' | 'closing', cause: WarBackdropCause): void {
  const internals = getBackdropInternals(host);
  clearTimeout(internals.timer);
  prepareTransition(host, phase);
  host.phase = phase;
  const ms = motionMs(host);
  const finish = () => {
    internals.timer = undefined;
    if (phase === 'opening') finishOpening(host, cause);
    else finishClosing(host, cause);
  };
  if (ms === 0) finish();
  else internals.timer = setTimeout(finish, ms);
}

/** Executes moveToBody for WarBackdrop. */
export function moveToBody(host: BackdropHost): void {
  host.feature<typeof Portal>('portal')?.moveToBody(host as unknown as WarBackdrop);
}

/** Executes moveBack for WarBackdrop. */
export function moveBack(host: BackdropHost): void {
  host.feature<typeof Portal>('portal')?.moveBack(host as unknown as WarBackdrop);
}

/** Executes unlock for WarBackdrop. */
export function unlock(host: BackdropHost): void {
  const internals = getBackdropInternals(host);
  internals.release?.();
  internals.release = undefined;
}

/** Executes dismiss for WarBackdrop. */
export async function dismiss(host: BackdropHost, cause: WarBackdropCause): Promise<void> {
  const internals = getBackdropInternals(host);
  if (host.passive || (host.phase !== 'open' && host.phase !== 'opening'))
    return;
  if (host.beforeDismiss) {
    let allowed = false;
    try {
      allowed = (await host.beforeDismiss()) !== false;
    } catch {
      allowed = false;
    }
    if (!allowed) {
      host.emit('dismiss-blocked', { cause });
      return;
    }
  }
  const dialog = internals.dialogs.at(-1);
  if (
    dialog?.isConnected &&
    !dialog.dispatchEvent(
      new CustomEvent('war-dialog-dismiss', {
        cancelable: true,
        detail: { cause },
      }),
    )
  ) {
    host.emit('dismiss-blocked', { cause });
    return;
  }
  void host.hide(cause);
}

/** Executes registerDialog for WarBackdrop. */
export function registerDialog(host: BackdropHost, dialog: HTMLElement): () => void {
  const internals = getBackdropInternals(host);
  if (!internals.dialogs.includes(dialog)) internals.dialogs.push(dialog);
  return () => {
    internals.dialogs = internals.dialogs.filter((d) => d !== dialog);
  };
}

/** Executes toggle for WarBackdrop. */
export function toggle(host: BackdropHost): Promise<boolean> {
  return host.open ? host.hide() : host.show();
}

/** Computes layerPosition for WarBackdrop. */
export function layerPosition(host: BackdropHost): number {
  return stackPosition(host) + 1;
}

/** Executes isTop for WarBackdrop. */
export function isTop(host: BackdropHost): boolean {
  const position = stackPosition(host);
  const size = stackSize(host.ownerDocument);
  return position < 0 ? size === 0 : position === size - 1;
}
