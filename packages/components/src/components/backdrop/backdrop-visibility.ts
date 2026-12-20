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
import { applyAdaptive, applyHandoff, applyStepTour } from './backdrop-events.js';
import { getT, applySay, applyNote } from './backdrop-locale.js';
import { applyStatusOpen, applyStatusClose, getContainer, measure } from './backdrop-status.js';
import { getMotionMs, applySettle } from './backdrop-motion.js';

/** Computes state for WarBackdrop. */
export function computeState(host: BackdropHost): WarBackdropState {
  return host.phase;
}

/** Computes visible for WarBackdrop. */
export function isVisible(host: BackdropHost): boolean {
  return (
    host.phase === 'opening' ||
    host.phase === 'open' ||
    host.phase === 'closing'
  );
}

/** Computes scope for WarBackdrop. */
export function getScope(host: BackdropHost): 'page' | 'container' {
  return getContainer(host) ? 'container' : 'page';
}

/** Executes show for WarBackdrop. */
export function renderValue(host: BackdropHost): Promise<boolean> {
  return handleRequest(host, true, 'method');
}

/** Executes hide for WarBackdrop. */
export function closeHide(host: BackdropHost, cause?: WarBackdropCause): Promise<boolean> {
  return handleRequest(host, false, enumOr(cause, WAR_BACKDROP_CAUSES, 'method'));
}

/** Executes refresh for WarBackdrop. */
export function updateValue(host: BackdropHost): void {
  measure(host);
}

/** Executes request for WarBackdrop. */
export function handleRequest(host: BackdropHost, want: boolean, cause: WarBackdropCause): Promise<boolean> {
  const internals = getBackdropInternals(host);
  const result = new Promise<boolean>((resolve) =>
    internals.waiters.push({ want, resolve }),
  );
  internals.wanted = want;
  host.open = want;
  if (!host.isConnected) {
    if (!want) applySettle(host, false, true);
    return result;
  }
  if (want) applyWantOpen(host, cause);
  else applyWantClose(host, cause);
  return result;
}

/** Executes wantOpen for WarBackdrop. */
export function applyWantOpen(host: BackdropHost, cause: WarBackdropCause): void {
  const internals = getBackdropInternals(host);
  clearTimeout(internals.minTimer);
  internals.minTimer = undefined;
  applySettle(host, false, false);
  if (host.phase === 'open') applySettle(host, true, true);
  if (host.phase === 'closing') {
    clearTimeout(internals.timer);
    internals.shownAt = Date.now();
    joinStack(host);
    handleEnter(host, 'opening', cause);
  } else if (host.phase === 'hidden') {
    const delay = parseMs(host.delay, 0, MAX_DELAY);
    if (delay === 0) handleBegin(host, cause);
    else {
      host.phase = 'pending';
      internals.timer = setTimeout(() => handleBegin(host, cause), delay);
    }
  }
}

/** Executes wantClose for WarBackdrop. */
export function applyWantClose(host: BackdropHost, cause: WarBackdropCause): void {
  const internals = getBackdropInternals(host);
  if (host.phase === 'pending') {
    clearTimeout(internals.timer);
    host.phase = 'hidden';
    applySettle(host, true, false);
    applySettle(host, false, true);
    return;
  }
  if (host.phase !== 'opening' && host.phase !== 'open') {
    if (host.phase === 'hidden') applySettle(host, false, true);
    return;
  }
  clearTimeout(internals.minTimer);
  const minimum = parseMs(host.minDuration, 0, MAX_DELAY);
  const wait = internals.shownAt + minimum - Date.now();
  if (wait > 0) internals.minTimer = setTimeout(() => handleValue(host, cause), wait);
  else handleValue(host, cause);
}

/** Executes begin for WarBackdrop. */
export function handleBegin(host: BackdropHost, cause: WarBackdropCause): void {
  const internals = getBackdropInternals(host);
  if (!host.emit('show', { cause }, { cancelable: true })) {
    host.phase = 'hidden';
    internals.wanted = false;
    host.open = false;
    applySettle(host, true, false);
    return;
  }
  internals.shownAt = Date.now();
  joinStack(host);
  handleEnter(host, 'opening', cause);
}

/** Executes end for WarBackdrop. */
export function handleValue(host: BackdropHost, cause: WarBackdropCause): void {
  const internals = getBackdropInternals(host);
  internals.minTimer = undefined;
  if (!host.emit('hide', { cause }, { cancelable: true })) {
    internals.wanted = true;
    host.open = true;
    applySettle(host, false, false);
    return;
  }
  internals.lastPosition = Math.max(stackPosition(host), 0);
  leaveStack(host);
  handleEnter(host, 'closing', cause);
}

/** Runs the side effects of starting to open or close. */
function createTransition(host: BackdropHost, phase: 'opening' | 'closing'): void {
  const internals = getBackdropInternals(host);
  if (phase === 'opening') {
    internals.origin = host.ownerDocument.activeElement;
    if (host.lockScroll && !host.passive && !internals.release)
      internals.release = lockScroll(host.ownerDocument);
    applyStatusOpen(host);
    applyAdaptive(host);
    if (host.tour?.length) applyStepTour(host, host.tourStep);
    if (host.portal) updateToBody(host);
    if (host.inertPage || host.modal)
      internals.restoreInert ??= applyInert(host, host.inertScope);
  } else {
    internals.restoreInert?.();
    internals.restoreInert = undefined;
    applyValue(host);
    applyStatusClose(host);
  }
}

/** Completes an opening transition. */
function handleOpening(host: BackdropHost, cause: WarBackdropCause): void {
  host.phase = 'open';
  host.emit('shown', { cause });
  applyNote(host, getT(host, 'backdropShown').toLowerCase());
  if (host.verbosity === 'verbose') applySay(host, getT(host, 'backdropShown'));
  host.emit('use', { kind: 'show', cause, at: Date.now() });
  applyHandoff(host);
  applySettle(host, true, true);
}

/** Restores focus to the origin element or the fallback selector. */
function applyFocus(host: BackdropHost, cause: WarBackdropCause, origin: Element | null): void {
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
function handleClosing(host: BackdropHost, cause: WarBackdropCause): void {
  const internals = getBackdropInternals(host);
  host.phase = 'hidden';
  const origin = internals.origin;
  internals.origin = null;
  applyFocus(host, cause, origin);
  host.emit('hidden', { cause });
  applyNote(host, getT(host, 'backdropHidden').toLowerCase());
  if (host.verbosity === 'verbose') applySay(host, getT(host, 'backdropHidden'));
  host.emit('use', { kind: 'hide', cause, at: Date.now() });
  updateBack(host);
  applySettle(host, false, true);
}

/** Moves the backdrop into an opening or closing phase. */
export function handleEnter(host: BackdropHost, phase: 'opening' | 'closing', cause: WarBackdropCause): void {
  const internals = getBackdropInternals(host);
  clearTimeout(internals.timer);
  createTransition(host, phase);
  host.phase = phase;
  const ms = getMotionMs(host);
  const finish = () => {
    internals.timer = undefined;
    if (phase === 'opening') handleOpening(host, cause);
    else handleClosing(host, cause);
  };
  if (ms === 0) finish();
  else internals.timer = setTimeout(finish, ms);
}

/** Executes moveToBody for WarBackdrop. */
export function updateToBody(host: BackdropHost): void {
  host.feature<typeof Portal>('portal')?.moveToBody(host as unknown as WarBackdrop);
}

/** Executes moveBack for WarBackdrop. */
export function updateBack(host: BackdropHost): void {
  host.feature<typeof Portal>('portal')?.moveBack(host as unknown as WarBackdrop);
}

/** Executes unlock for WarBackdrop. */
export function applyValue(host: BackdropHost): void {
  const internals = getBackdropInternals(host);
  internals.release?.();
  internals.release = undefined;
}

/** Executes dismiss for WarBackdrop. */
export async function closeValue(host: BackdropHost, cause: WarBackdropCause): Promise<void> {
  const internals = getBackdropInternals(host);
  if (host.passive || (host.phase !== 'open' && host.phase !== 'opening'))
    return;
  if (host.beforeDismiss) {
    let isAllowed = false;
    try {
      isAllowed = (await host.beforeDismiss()) !== false;
    } catch {
      isAllowed = false;
    }
    if (!isAllowed) {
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
export function applyDialog(host: BackdropHost, dialog: HTMLElement): () => void {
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
export function getLayerPosition(host: BackdropHost): number {
  return stackPosition(host) + 1;
}

/** Executes isTop for WarBackdrop. */
export function isTop(host: BackdropHost): boolean {
  const position = stackPosition(host);
  const size = stackSize(host.ownerDocument);
  return position < 0 ? size === 0 : position === size - 1;
}
