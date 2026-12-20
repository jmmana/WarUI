import type { CopyButtonHost } from './copy-button-host.js';
import { CopyFailure } from './copy-button-constants.js';
import type { WarCopyResult } from './copy-button-types.js';
import { resolve } from './copy-read-source.js';

/** Executes dismissConfirm for WarCopyButton. */
export function dismissConfirm(host: CopyButtonHost, returnFocus = true): void {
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
    host.emitInteraction({
      action: 'confirm-cancel',
      result: 'canceled',
      reason: 'canceled',
      trigger: host.activeTrigger,
    });
    exec.resolve(host.fail(new CopyFailure('canceled')));
  } else if (resolver) {
    resolver(false);
  }
  if (returnFocus && host.isConnected) {
    void host.updateComplete.then(() =>
      host.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus(),
    );
  }
}
/** Handles cancelConfirm callback for WarCopyButton. */
export function cancelConfirm(host: CopyButtonHost): void {
  host.dismissConfirm(true);
}
/** Handles acceptConfirm callback for WarCopyButton. */
export function acceptConfirm(host: CopyButtonHost): void {
  host.stopOutsideConfirm?.();
  host.stopOutsideConfirm = undefined;
  const exec = host.confirmExecution;
  host.confirmExecution = undefined;
  host.confirmOpen = false;
  host.confirmPromptText = '';
  if (!exec) return;
  host.emitInteraction({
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
    host.dismissConfirm(true);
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
  host.emitInteraction({
    action: 'confirm-open',
    trigger: host.activeTrigger,
  });
  const doc = host.ownerDocument;
  if (doc) {
    const onPointerDown = (event: Event): void => {
      const path =
        typeof event.composedPath === 'function' ? event.composedPath() : [];
      if (!path.includes(host)) host.dismissConfirm(false);
    };
    doc.addEventListener('pointerdown', onPointerDown, true);
    host.stopOutsideConfirm = () =>
      doc.removeEventListener('pointerdown', onPointerDown, true);
  }
  return new Promise<WarCopyResult>((resolve) => {
    host.confirmExecution = { resolve, runNow };
  });
}
