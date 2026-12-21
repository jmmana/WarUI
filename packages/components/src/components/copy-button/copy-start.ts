import type { CopyButtonHost } from './copy-button-host.js';
import type {
  WarCopyResult,
  WarCopyFormat,
  WarCopySource,
  WarCopyConfirmContext,
} from './copy-button-types.js';
import {
  CopyFailure,
  FORMATS,
  isThenable,
  isPasswordField,
} from './copy-button-constants.js';
import type { WarCopyItem, WarCopyMask } from './copy-security.js';
import { enumOr } from '../../base/variants.js';
import { applyFeedbackClear, setFeedbackState, resolveItemOverride } from './copy-feedback-state.js';
import { emitInteraction } from './copy-shortcut-clear.js';
import { openConfirmDialog } from './copy-confirm-dialog.js';
import { applyPlanWrite } from './copy-hooks.js';
import { getFail } from './copy-outcome.js';

/** Runs the copy plan and returns the result. */
export function applyCopy(
  host: CopyButtonHost,
  targetItem?: string | number,
): Promise<WarCopyResult> {
  if (host.pending) return host.pending;
  if (host.blocked) return Promise.resolve({ ok: false, reason: 'disabled' });
  const itemOverride =
    host.items !== undefined ? resolveItemOverride(host, targetItem) : undefined;
  if (host.items !== undefined && !itemOverride) {
    return Promise.resolve(getFail(host, new CopyFailure('empty')));
  }
  if (itemOverride?.item.disabled) {
    return Promise.resolve({ ok: false, reason: 'disabled' });
  }
  return applyCopyStart(host, itemOverride);
}
/** Starts a copy after the guards pass and returns the result. */
export function applyCopyStart(
  host: CopyButtonHost,
  itemOverride?: { item: WarCopyItem; key: string; index: number },
): Promise<WarCopyResult> {
  if (host.pending) return host.pending;
  host.disconnectedDuringWork = false;
  host.gesture = host.userInitiated;
  host.userInitiated = false;
  host.activeTrigger = host.nextTrigger;
  host.nextTrigger = 'api';
  host.working = true;
  host.announcement = '';
  applyFeedbackClear(host);
  if (host.state !== 'idle') setFeedbackState(host, 'idle');
  host.pending = handleValue(host, itemOverride).finally(() => {
    host.pending = undefined;
    host.working = false;
  });
  return host.pending;
}
/** Executes activeMask for WarCopyButton. */
export function getActiveMask(
  host: CopyButtonHost,
  item?: WarCopyItem,
): WarCopyMask {
  if (item && item.mask !== undefined) return item.mask;
  return host.mask;
}
/** Executes isSensitiveFor for WarCopyButton. */
export function isSensitiveFor(
  host: CopyButtonHost,
  item?: WarCopyItem,
): boolean {
  return Boolean(
    item?.sensitive || item?.mask || host.mask || isSensitive(host),
  );
}
/** Executes activeFormat for WarCopyButton. */
export function getActiveFormat(
  host: CopyButtonHost,
  item?: WarCopyItem,
): WarCopyFormat {
  return item?.format ? enumOr(item.format, FORMATS, host.format) : host.format;
}
type ConfirmItem = { item: WarCopyItem; key: string; index: number } | undefined;

/** Emits the confirm interaction event shared by the confirm open, accept and cancel steps. */
function emitConfirmStep(host: CopyButtonHost, ctx: WarCopyConfirmContext, fmt: WarCopyFormat, step: 'confirm-open' | 'confirm-accept' | 'confirm-cancel', itemOverride: ConfirmItem): void {
  emitInteraction(host, {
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
  return getFail(host, new CopyFailure('canceled'), undefined, itemOverride);
}

/** Runs the copy after the confirm callback accepts, or fails as canceled when it declines. */
function handleConfirmCallback(host: CopyButtonHost, confirmOpt: (ctx: WarCopyConfirmContext) => boolean | Promise<boolean>, itemOverride: ConfirmItem): Promise<WarCopyResult> {
  const fmt = getActiveFormat(host, itemOverride?.item);
  const src: WarCopySource = itemOverride ? 'item' : 'value';
  const ctx: WarCopyConfirmContext = {
    format: fmt,
    source: src,
    sensitive: isSensitiveFor(host, itemOverride?.item),
    ...(itemOverride?.item.id ? { itemId: itemOverride.item.id } : {}),
  };
  emitConfirmStep(host, ctx, fmt, 'confirm-open', itemOverride);
  let decision: boolean | Promise<boolean>;
  try {
    decision = confirmOpt(ctx);
  } catch {
    return Promise.resolve(getFailCanceledConfirm(host, ctx, fmt, itemOverride));
  }
  if (!isThenable(decision)) {
    if (!decision) return Promise.resolve(getFailCanceledConfirm(host, ctx, fmt, itemOverride));
    emitConfirmStep(host, ctx, fmt, 'confirm-accept', itemOverride);
    return applyPlanWrite(host, itemOverride);
  }
  return Promise.resolve(decision)
    .then((accepted) => {
      if (host.disconnectedDuringWork || !accepted) return getFailCanceledConfirm(host, ctx, fmt, itemOverride);
      emitConfirmStep(host, ctx, fmt, 'confirm-accept', itemOverride);
      return applyPlanWrite(host, itemOverride);
    })
    .catch(() => getFailCanceledConfirm(host, ctx, fmt, itemOverride));
}

/** Executes run for WarCopyButton. */
export function handleValue(
  host: CopyButtonHost,
  itemOverride?: { item: WarCopyItem; key: string; index: number },
): Promise<WarCopyResult> {
  const confirmOpt = host.confirm;
  if (typeof confirmOpt === 'function') return handleConfirmCallback(host, confirmOpt, itemOverride);

  if (
    confirmOpt === true ||
    (typeof confirmOpt === 'string' && confirmOpt.trim().length > 0)
  ) {
    const prompt =
      typeof confirmOpt === 'string' && confirmOpt.trim()
        ? confirmOpt.trim()
        : host.i18n.message('copyConfirmPrompt');
    return openConfirmDialog(host, prompt, () =>
      applyPlanWrite(host, itemOverride),
    );
  }

  return applyPlanWrite(host, itemOverride);
}
/** Executes isSensitive for WarCopyButton. */
export function isSensitive(host: CopyButtonHost): boolean {
  if (host.sensitive) return true;
  try {
    return !!host.for && isPasswordField(host.resolve(host.for));
  } catch {
    return false;
  }
}
