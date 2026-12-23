import type { CopyButtonHost } from './copy-button-host.js';
import type {
  WarCopyResult,
  WarCopyFormat,
} from './copy-button-types.js';
import {
  CopyFailure,
  FORMATS,
  isPasswordField,
  isThenable,
} from './copy-button-constants.js';
import type { WarCopyItem, WarCopyMask } from './copy-security.js';
import { enumOr } from '../../base/variants.js';
import { emitInteraction } from './copy-shortcut-clear.js';
import { applyFeedbackClear, setFeedbackState, resolveItemOverride } from './copy-feedback-state.js';
import { loadFeature } from '../../base/features.js';
import type * as Confirm from './features/confirm.js';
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
/** Returns what the confirmation code needs from the first load. */
function getConfirmCore(): Confirm.ConfirmCore {
  return { CopyFailure, isThenable, emitInteraction, applyPlanWrite, getFail, getActiveFormat, isSensitiveFor };
}

/** Runs the copy, behind the confirmation when `confirm` asks for one. */
export function handleValue(
  host: CopyButtonHost,
  itemOverride?: { item: WarCopyItem; key: string; index: number },
): Promise<WarCopyResult> {
  const option = host.confirm;
  const asks =
    typeof option === 'function' ||
    option === true ||
    (typeof option === 'string' && option.trim().length > 0);
  if (!asks) return applyPlanWrite(host, itemOverride);
  const loaded = host.feature<typeof Confirm>('confirm');
  if (loaded) return loaded.handleConfirm(getConfirmCore(), host, itemOverride);
  // Never copy unconfirmed: if the code cannot load, the copy counts as canceled.
  return loadFeature<typeof Confirm>(host, 'confirm').then((mod) =>
    mod && !host.disconnectedDuringWork
      ? mod.handleConfirm(getConfirmCore(), host, itemOverride)
      : getFail(host, new CopyFailure('canceled'), undefined, itemOverride),
  );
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
