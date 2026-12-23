/**
 * The confirmation asked before a copy, as a callback or a built-in dialog.
 * Loaded when `confirm` is set.
 */
import type { CopyButtonHost } from '../copy-button-host.js';
import type { WarCopyConfirmContext, WarCopyFormat, WarCopyResult, WarCopySource } from '../copy-button-types.js';
import type { CopyFailure, isThenable } from '../copy-button-constants.js';
import type { emitInteraction } from '../copy-shortcut-clear.js';
import type { applyPlanWrite } from '../copy-hooks.js';
import type { getFail } from '../copy-outcome.js';
import type { getActiveFormat, isSensitiveFor } from '../copy-start.js';
import type { WarCopyItem } from '../copy-security.js';

/** What the component hands this code, so it imports nothing from the first load. */
export interface ConfirmCore {
  CopyFailure: typeof CopyFailure;
  isThenable: typeof isThenable;
  emitInteraction: typeof emitInteraction;
  applyPlanWrite: typeof applyPlanWrite;
  getFail: typeof getFail;
  getActiveFormat: typeof getActiveFormat;
  isSensitiveFor: typeof isSensitiveFor;
}

// Set by `handleConfirm`, the only way a confirmation opens.
let core: ConfirmCore;

type ConfirmItem = { item: WarCopyItem; key: string; index: number } | undefined;

/** Emits the confirm interaction event shared by the confirm open, accept and cancel steps. */
function emitConfirmStep(host: CopyButtonHost, ctx: WarCopyConfirmContext, fmt: WarCopyFormat, step: 'confirm-open' | 'confirm-accept' | 'confirm-cancel', itemOverride: ConfirmItem): void {
  core.emitInteraction(host, {
    action: step,
    ...(step === 'confirm-cancel' ? { result: 'canceled', reason: 'canceled' } : {}),
    format: fmt,
    sensitive: ctx.sensitive,
    itemId: itemOverride?.item.id,
    trigger: host.activeTrigger,
  });
}

/** Records a canceled confirmation and returns the canceled failure result. */
function getFailCanceledConfirm(host: CopyButtonHost, ctx: WarCopyConfirmContext, fmt: WarCopyFormat, itemOverride: ConfirmItem): WarCopyResult {
  emitConfirmStep(host, ctx, fmt, 'confirm-cancel', itemOverride);
  return core.getFail(host, new core.CopyFailure('canceled'), undefined, itemOverride);
}

/** Runs the copy after the confirm callback accepts, or fails as canceled when it declines. */
function handleConfirmCallback(host: CopyButtonHost, confirmOpt: (ctx: WarCopyConfirmContext) => boolean | Promise<boolean>, itemOverride: ConfirmItem): Promise<WarCopyResult> {
  const fmt = core.getActiveFormat(host, itemOverride?.item);
  const src: WarCopySource = itemOverride ? 'item' : 'value';
  const ctx: WarCopyConfirmContext = {
    format: fmt,
    source: src,
    sensitive: core.isSensitiveFor(host, itemOverride?.item),
    ...(itemOverride?.item.id ? { itemId: itemOverride.item.id } : {}),
  };
  emitConfirmStep(host, ctx, fmt, 'confirm-open', itemOverride);
  let decision: boolean | Promise<boolean>;
  try {
    decision = confirmOpt(ctx);
  } catch {
    return Promise.resolve(getFailCanceledConfirm(host, ctx, fmt, itemOverride));
  }
  if (!core.isThenable(decision)) {
    if (!decision) return Promise.resolve(getFailCanceledConfirm(host, ctx, fmt, itemOverride));
    emitConfirmStep(host, ctx, fmt, 'confirm-accept', itemOverride);
    return core.applyPlanWrite(host, itemOverride);
  }
  return Promise.resolve(decision)
    .then((accepted) => {
      if (host.disconnectedDuringWork || !accepted) return getFailCanceledConfirm(host, ctx, fmt, itemOverride);
      emitConfirmStep(host, ctx, fmt, 'confirm-accept', itemOverride);
      return core.applyPlanWrite(host, itemOverride);
    })
    .catch(() => getFailCanceledConfirm(host, ctx, fmt, itemOverride));
}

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
    core.emitInteraction(host, {
      action: 'confirm-cancel',
      result: 'canceled',
      reason: 'canceled',
      trigger: host.activeTrigger,
    });
    exec.resolve(core.getFail(host, new core.CopyFailure('canceled')));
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
  core.emitInteraction(host, {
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
  core.emitInteraction(host, {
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
/** Opens the callback or built-in confirmation that `confirm` asks for, then copies. */
export function handleConfirm(deps: ConfirmCore, host: CopyButtonHost, itemOverride: ConfirmItem): Promise<WarCopyResult> {
  core = deps;
  const confirmOpt = host.confirm;
  if (typeof confirmOpt === 'function') return handleConfirmCallback(host, confirmOpt, itemOverride);
  const prompt =
    typeof confirmOpt === 'string' && confirmOpt.trim()
      ? confirmOpt.trim()
      : host.i18n.message('copyConfirmPrompt');
  return openConfirmDialog(host, prompt, () => core.applyPlanWrite(host, itemOverride));
}
