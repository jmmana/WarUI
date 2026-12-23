import type * as Frame from './features/frame.js';
import type * as Layout from './features/layout.js';
import type * as Route from './features/route.js';
import type { ModalHost } from './modal-host.js';
import type { WarModal } from './war-modal.js';

/** Handles onHistory callback for WarModal. */
export function onHistory(host: ModalHost): void {
  host.feature<typeof Route>('route')?.onHistory(host as unknown as WarModal);
}

/** Handles onViewport callback for WarModal. */
export function onViewport(host: ModalHost, update: boolean | Event = true): void {
  host.feature<typeof Layout>('layout')?.onViewport(host as unknown as WarModal, update);
}

/** Handles onMessage callback for WarModal. */
export function onMessage(host: ModalHost, event: MessageEvent): void {
  host.feature<typeof Frame>('frame')?.onMessage(host as unknown as WarModal, event);
}

/** Handles onFocusIn callback for WarModal. */
export function onFocusIn(host: ModalHost, event: Event): void {
  host.hold(true);
  const origin = event.composedPath()[0] as HTMLElement;
  origin.scrollIntoView?.({ block: 'nearest' });
}

/** Handles onInput callback for WarModal. */
export function onInput(host: ModalHost, event: Event): void {
  const field = event.target as HTMLInputElement;
  if (!host.errors.some((error) => error.field === field)) return;
  if (field.validity.valid) {
    host.errors = host.errors.filter((error) => error.field !== field);
    host.requestUpdate();
  }
}

/** Handles onCancel callback for WarModal. */
export function onCancel(host: ModalHost, event: Event): void {
  if (event.target !== host.dialog) return;
  event.preventDefault();
  if (!host.noEscape) host.dismiss('escape');
}

/** Handles onNativeClose callback for WarModal. */
export function onNativeClose(host: ModalHost): void {
  // The browser may force-close a dialog; put it back if the state says open.
  const dialog = host.dialog;
  if (host.open && host.unlock && dialog && !dialog.open) dialog.showModal();
}

/** Handles onPointer callback for WarModal. */
export function onPointer(host: ModalHost, event: Event): void {
  const { clientX: x, clientY: y } = event as PointerEvent;
  const box = host.dialog?.getBoundingClientRect();
  host.hold(
    x === undefined ||
      !box ||
      (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom),
  );
}

/** Handles onPointerDown callback for WarModal. */
export function onPointerDown(host: ModalHost, event: Event): void {
  host.pressedBackdrop = event.target === host.dialog;
}

/** Handles onBackdropClick callback for WarModal. */
export function onBackdropClick(host: ModalHost, event: Event): void {
  const outside = host.pressedBackdrop && event.target === host.dialog;
  host.pressedBackdrop = false;
  if (outside && !host.noBackdropClose) host.dismiss('backdrop');
}

/** Handles onSubmit callback for WarModal. */
export function onSubmit(host: ModalHost, event: Event): void {
  const form = event.target as HTMLFormElement;
  if (form.getAttribute('method') !== 'dialog' || event.defaultPrevented)
    return;
  event.preventDefault();
  const submitter = (event as SubmitEvent).submitter as
    HTMLButtonElement | null | undefined;
  host.dismiss('submit', submitter?.value ?? '');
}

/** Handles onAction callback for WarModal. */
export function onAction(host: ModalHost, event: Event): void {
  for (const node of event.composedPath()) {
    if (node === host) return;
    if (node instanceof Element && node.hasAttribute('data-war-close')) {
      host.dismiss('action', node.getAttribute('data-war-close') ?? '');
      return;
    }
  }
}
