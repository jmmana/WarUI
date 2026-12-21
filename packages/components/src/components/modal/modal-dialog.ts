import type * as Actions from './features/actions.js';
import type * as Guards from './features/guards.js';
import type * as Layout from './features/layout.js';
import type * as Route from './features/route.js';
import type * as WindowControls from './features/window-controls.js';
import { releaseServerDialog } from '../../base/server-dialog.js';
import { lockScroll } from '../../controllers/overlay/scroll-lock.js';
import type { WarModalReason } from './modal-types.js';
import { WarModalDismissed } from './modal-constants.js';
import type { ModalHost } from './modal-host.js';
import type { WarModal } from './war-modal.js';

const openModals: WarModal[] = [];

/** Executes show for WarModal. */
export function show(host: ModalHost): void {
  if (host.open || host.suppressed()) return;
  if (!host.emit('before-open', {}, { cancelable: true })) return;
  host.open = true;
  host.announce(true, 'api', '');
}

/** Executes close for WarModal. */
export function close(host: ModalHost, returnValue = ''): void {
  if (!host.open) return;
  host.open = false;
  host.announce(false, 'api', returnValue);
}

/** Executes hide for WarModal. */
export function hide(host: ModalHost, returnValue = ''): void {
  host.close(returnValue);
}

/** Executes result for WarModal. */
export function result(host: ModalHost): Promise<string> {
  const promise = new Promise<string>((resolve, reject) => {
    host.waiting.push({ resolve, reject });
  });
  host.show();
  return promise;
}

/** Executes extend for WarModal. */
export function extend(host: ModalHost, milliseconds = host.autoClose): void {
  if (!host.ticking) return;
  host.left += milliseconds;
  host.requestUpdate();
}

/** Executes resetPosition for WarModal. */
export function resetPosition(host: ModalHost): void {
  host.shift = { x: 0, y: 0 };
  host.box = undefined;
  host.store('size', null);
  host.requestUpdate();
}

/** Executes settle for WarModal. */
export function settle(host: ModalHost, reason: WarModalReason, returnValue: string): void {
  const waiting = host.waiting.splice(0);
  const accepted = reason === 'action' || reason === 'submit' || returnValue;
  for (const one of waiting)
    if (accepted && returnValue !== 'cancel') one.resolve(returnValue);
    else one.reject(new WarModalDismissed(reason));
}

/** Executes dismiss for WarModal. */
export function dismiss(host: ModalHost, reason: WarModalReason, returnValue = ''): void {
  if (!host.open || host.busy) return;
  const keeping = reason !== 'action' && reason !== 'submit';
  if (host.guard && keeping) {
    void host.confirmDismiss(reason, returnValue);
    return;
  }
  if (host.dirty && keeping && !host.discarding) {
    host.discarding = true;
    host.requestUpdate();
    return;
  }
  host.finishDismiss(reason, returnValue);
}

/** Executes finishDismiss for WarModal. */
export function finishDismiss(host: ModalHost, reason: WarModalReason, returnValue: string): void {
  if (!host.open) return;
  const detail = { open: false, reason, returnValue };
  if (!host.emit('close-request', detail, { cancelable: true })) return;
  if (!host.controlled) host.open = false;
  host.announce(false, reason, returnValue);
}

/** Computes passive for WarModal. @exception default-path */
export function passive(host: ModalHost): boolean {
  return host.nonModal || host.mode !== 'dialog';
}

/** Computes dialog for WarModal. */
export function dialog(host: ModalHost): HTMLDialogElement | null {
  return host.renderRoot.querySelector('dialog');
}

/** Opens the native dialog element in modal or modeless mode with fallback. */
function openNativeDialog(host: ModalHost, dialog: HTMLDialogElement): void {
  host.shownModal = !host.passive;
  if (host.shownModal && typeof dialog.showModal === 'function')
    dialog.showModal();
  else if (!host.shownModal && typeof dialog.show === 'function')
    dialog.show();
  else {
    dialog.setAttribute('open', '');
    if (host.shownModal) host.makeInert();
  }
}

/** Moves initial focus to the configured target, autofocus element, or dialog. */
function focusInitialModalTarget(host: ModalHost, dialog: HTMLDialogElement): void {
  const stops = host.stops();
  const target =
    (host.initialFocus
      ? host.querySelector<HTMLElement>(host.initialFocus)
      : null) ??
    host.querySelector<HTMLElement>('[autofocus]') ??
    stops.find((item) => item.getRootNode() !== host.shadowRoot) ??
    stops[0] ??
    dialog;
  target.focus();
}

/** Executes showDialog for WarModal. */
export function showDialog(host: ModalHost): void {
  if (host.feature<typeof Layout>('layout')?.enterPortal(host as unknown as WarModal)) return;
  const dialog = host.dialog;
  if (!dialog || !host.isConnected) return;
  const others = openModals.filter((other) => other !== (host as unknown as WarModal));
  if (host.maxDepth > 0 && others.length >= host.maxDepth) {
    host.open = false;
    return;
  }
  openModals.push(host as unknown as WarModal);
  host.dataset.depth = String(openModals.length);
  host.restorer.capture();
  if (!host.heading && !host.label)
    host.emit('diagnostic', { message: 'The modal has no accessible name' });
  releaseServerDialog(dialog);
  openNativeDialog(host, dialog);
  const release =
    host.shownModal && !host.noScrollLock ? host.lockPage() : () => undefined;
  host.unlock = release;
  host.feature<typeof WindowControls>('windowControls')?.restoreSize(host as unknown as WarModal);
  const layout = host.feature<typeof Layout>('layout');
  layout?.observe(host as unknown as WarModal, dialog);
  layout?.applyOrigin(host as unknown as WarModal, dialog);
  host.feature<typeof Route>('route')?.enterRoute(host as unknown as WarModal);
  layout?.stackNotice(host as unknown as WarModal, dialog, openModals);
  void host.feature<typeof Actions>('actions')?.load(host as unknown as WarModal);
  host.emit('after-open', {});
  // Notices never steal focus.
  if (host.mode !== 'dialog') {
    host.startTimer();
    return;
  }
  focusInitialModalTarget(host, dialog);
  if (host.shownModal && !host.noTrap) host.trap.activate();
  // Started after the initial focus so that it does not pause the countdown.
  host.startTimer();
}

/** Executes lockPage for WarModal. */
export function lockPage(host: ModalHost): () => void {
  const doc = host.ownerDocument;
  const root = doc.documentElement;
  const gutter = (doc.defaultView?.innerWidth ?? 0) - root.clientWidth;
  const padding = root.style.paddingRight;
  // Compensate the scrollbar so the page does not jump.
  if (gutter > 0 && root.clientWidth > 0 && !root.style.overflow)
    root.style.paddingRight = `${gutter}px`;
  const unlock = lockScroll(doc);
  return () => {
    unlock();
    if (!root.style.overflow) root.style.paddingRight = padding;
  };
}

/** Executes hideDialog for WarModal. @exception default-path */
export function hideDialog(host: ModalHost): void {
  if (!host.unlock) return;
  const index = openModals.indexOf(host as unknown as WarModal);
  if (index >= 0) openModals.splice(index, 1);
  if (!host.keepAlive) host.loaded = undefined;
  delete host.dataset.depth;
  host.trap.deactivate();
  host.unlock();
  host.unlock = undefined;
  host.stopTimer();
  host.observer?.disconnect();
  host.observer = undefined;
  const dialog = host.dialog;
  if (dialog?.open) {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }
  host.feature<typeof Route>('route')?.leaveRoute(host as unknown as WarModal);
  for (const node of host.inerted) node.removeAttribute('inert');
  host.inerted = [];
  host.restorer.restore(
    host.returnTo
      ? (host.ownerDocument.querySelector<HTMLElement>(host.returnTo) ??
          undefined)
      : undefined,
    { restoreFocus: !host.noRestoreFocus && host.mode === 'dialog' },
  );
  host.emit('after-close', {});
}

/** Executes measure for WarModal. */
export function measure(host: ModalHost, width: number): void {
  host.dialog?.toggleAttribute('data-compact', width < host.compactBelow);
}

/** Executes makeInert for WarModal. */
export function makeInert(host: ModalHost): void {
  let node: Element | null =
    host.renderRoot instanceof ShadowRoot ? host.renderRoot.host : null;
  while (node?.parentElement) {
    for (const sibling of node.parentElement.children)
      if (sibling !== node && !sibling.hasAttribute('inert')) {
        sibling.setAttribute('inert', '');
        host.inerted.push(sibling);
      }
    if (node.parentElement === host.ownerDocument.body) break;
    node = node.parentElement;
  }
}

/** Executes confirmDismiss for WarModal. */
export async function confirmDismiss(host: ModalHost, reason: WarModalReason, returnValue: string,): Promise<void> {
  await host.feature<typeof Guards>('guards')?.confirmDismiss(
    host as unknown as WarModal,
    reason,
    returnValue,
  );
}

/** Executes activate for WarModal. */
export function activate(host: ModalHost, value: string): void {
  if (host.busy || host.loading) return;
  const button = host.buttons.find((item) => item.value === value);
  if (button?.disabled) return;
  if (button?.variant === 'danger' && !host.confirmed()) return;
  const detail = { value };
  if (!host.emit('action', detail, { cancelable: true })) return;
  if (button?.keepOpen) return;
  if (!host.onConfirm || value === 'cancel') {
    host.dismiss('action', value);
    return;
  }
  void host.feature<typeof Guards>('guards')?.runConfirm(host as unknown as WarModal, value);
}

/** Executes confirmed for WarModal. */
export function confirmed(host: ModalHost): boolean {
  return host.dangerLevel !== 'type' || host.typed === host.confirmText;
}
