import type { CopyButtonHost } from './copy-button-host.js';
import { CopyFailure } from './copy-button-constants.js';
import type { WarCopyResult } from './copy-button-types.js';
import { emitInteraction } from './copy-shortcut-clear.js';
import { getFail } from './copy-outcome.js';

/** Closes the confirmation and optionally restores focus. */
export function handleConfirmDismiss(host: CopyButtonHost, returnFocus = true): void {
  host.stopOutsideConfirm?.();
  host.stopOutsideConfirm = undefined;
  if (!host.confirmOpen && !host.confirmExecution && !host.confirmResolver)
    return;
  host.confirmOpen = false;
  host.confirmPromptText = '';
  const exec = host.confirmExecution;
  host.confirmExecution = undefined;
  const resolver = host.confirmResolver;
  host.confirmResolver = undefined;
  if (exec) {
    emitInteraction(host, {
      action: 'confirm-cancel',
      result: 'canceled',
      reason: 'canceled',
      trigger: host.activeTrigger,
    });
    exec.resolve(getFail(host, new CopyFailure('canceled')));
  } else if (resolver) {
    resolver(false);
  }
  if (returnFocus && host.isConnected) {
    void host.updateComplete.then(() =>
      host.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus(),
    );
  }
}
/** Cancels the confirmation without copying. */
export function handleConfirmCancel(host: CopyButtonHost): void {
  handleConfirmDismiss(host, true);
}
/** Accepts the confirmation and continues the copy. */
export function handleConfirmAccept(host: CopyButtonHost): void {
  host.stopOutsideConfirm?.();
  host.stopOutsideConfirm = undefined;
  const exec = host.confirmExecution;
  host.confirmExecution = undefined;
  host.confirmOpen = false;
  host.confirmPromptText = '';
  if (!exec) return;
  emitInteraction(host, {
    action: 'confirm-accept',
    trigger: host.activeTrigger,
  });
  // Call synchronously inside host click handler to preserve user gesture
  void exec.runNow().then(exec.resolve);
}
/** Handles handleConfirmKey callback for WarCopyButton. */
export function handleConfirmKey(
  host: CopyButtonHost,
  event: KeyboardEvent,
): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    handleConfirmDismiss(host, true);
  }
}
/** Executes openConfirmDialog for WarCopyButton. */
export function openConfirmDialog(
  host: CopyButtonHost,
  prompt: string,
  runNow: () => Promise<WarCopyResult>,
): Promise<WarCopyResult> {
  host.confirmPromptText = prompt;
  host.confirmOpen = true;
  emitInteraction(host, {
    action: 'confirm-open',
    trigger: host.activeTrigger,
  });
  const doc = host.ownerDocument;
  if (doc) {
    const onPointerDown = (event: Event): void => {
      const path =
        typeof event.composedPath === 'function' ? event.composedPath() : [];
      if (!path.includes(host)) handleConfirmDismiss(host, false);
    };
    doc.addEventListener('pointerdown', onPointerDown, true);
    host.stopOutsideConfirm = () =>
      doc.removeEventListener('pointerdown', onPointerDown, true);
  }
  return new Promise<WarCopyResult>((resolve) => {
    host.confirmExecution = { resolve, runNow };
  });
}
