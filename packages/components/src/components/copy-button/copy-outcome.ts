import type { CopyButtonHost } from './copy-button-host.js';
import { plan } from './copy-plan.js';
import type {
  Plan,
  WarCopyResult,
  WarCopyErrorDetail,
  WarCopyFailureReason,
  WarCopySuccessDetail,
  WarCopySource,
  WarCopyFormat,
} from './copy-button-types.js';
import {
  type WarCopyItem,
  detectSecureContext,
  maskValue,
} from './copy-security.js';
import { CopyFailure } from './copy-button-constants.js';
import { blocked } from './copy-accessibility-announce.js';
import { isSensitive } from './copy-start.js';
import type * as Toast from './features/toast.js';
import { previewText } from './copy-feedback.js';
import { parseNormalizedNumber, formatCopyQuantity } from './copy-i18n.js';

/** Executes fail for WarCopyButton. */
export function fail(
  host: CopyButtonHost,
  error: unknown,
  plan?: Plan,
  itemOverride?: { item: WarCopyItem; key: string; index: number },
): WarCopyResult {
  const failure =
    error instanceof CopyFailure ? error : new CopyFailure('source', error);
  const blocked =
    failure.reason === 'denied' || failure.reason === 'unsupported';
  const isSensitive = host.isSensitiveFor(itemOverride?.item);
  const manual =
    blocked &&
    !host.noManualFallback &&
    typeof plan?.text === 'string' &&
    plan.text !== '' &&
    plan.source !== 'image' &&
    !isSensitive;
  const fmt = host.activeFormat(itemOverride?.item);
  const detail = buildCopyErrorDetail(failure, manual, fmt, itemOverride);
  const message = host.errorMessage(failure.reason);
  host.error = failure.reason;
  host.tip = message;
  host.previewShown = '';
  host.manualText = manual ? (plan?.text as string) : '';
  host.manualDetail = manual && plan ? buildManualDetail(host, plan, fmt) : undefined;
  host.promptFocus = manual && host.gesture;
  if (itemOverride) host.setItemState(itemOverride.key, 'error');
  host.setState('error', !manual);
  host.recordAndEmit('copy-error', detail);
  if (failure.reason === 'transform' || failure.reason === 'source') reportBoundaryError(host, failure, message);
  host.emitInteraction({
    action: host.activeTrigger === 'shortcut' ? 'shortcut' : 'copy',
    result: failure.reason === 'canceled' ? 'canceled' : 'error',
    format: fmt,
    source: plan?.source,
    reason: failure.reason,
    trigger: host.activeTrigger,
    sensitive: isSensitive,
    itemId: itemOverride?.item.id ?? itemOverride?.key,
  });
  host.notify(message);
  const announcement =
    host.announceLevel === 'verbose' && manual
      ? host.i18n.message('copyButtonPromptOpened')
      : message;
  host.say(announcement);
  return { ok: false, ...detail };
}
/** Builds the error detail event payload for a failed copy. */
function buildCopyErrorDetail(failure: CopyFailure, manual: boolean, fmt: WarCopyFormat, itemOverride?: { item: WarCopyItem; key: string; index: number }): WarCopyErrorDetail {
  return {
    reason: failure.reason,
    error: failure.cause,
    manual,
    format: fmt,
    result: failure.reason === 'canceled' ? 'canceled' : 'error',
    timestamp: Date.now(),
    ...(itemOverride
      ? {
          itemId: itemOverride.item.id ?? itemOverride.key,
          itemIndex: itemOverride.index,
        }
      : {}),
  };
}

/** Builds the manual fallback detail shown when the browser blocked the copy. */
function buildManualDetail(host: CopyButtonHost, plan: Plan, fmt: WarCopyFormat): CopyButtonHost["manualDetail"] {
  return {
      source: plan.source,
      realText: plan.text as string,
      detail: {
        text: plan.text as string,
        value: plan.text as string,
        format: fmt,
        source: plan.source,
        language: host.language,
        masked: false,
        method: 'legacy',
        fallback: true,
        degraded: false,
        result: 'success',
        timestamp: Date.now(),
      },
    };
}

/** Records the error boundary state and emits the boundary error event. */
function reportBoundaryError(host: CopyButtonHost, failure: CopyFailure, message: string): void {
  host.boundaryError = {
    hasError: true,
    source: failure.reason,
    message,
    error: failure.cause,
    lastGoodValue: host.boundaryError.lastGoodValue || host.value,
    retryCount: host.boundaryError.retryCount,
    timestamp: host.activeClock.now(),
  };
  host.recordAndEmit('copy-button-error', {
    source: failure.reason,
    message,
    error: failure.cause,
    lastGoodValue: host.boundaryError.lastGoodValue,
    retryCount: host.boundaryError.retryCount,
  });
}

/** Executes errorMessage for WarCopyButton. */
export function errorMessage(
  host: CopyButtonHost,
  reason: WarCopyFailureReason,
): string {
  const custom = host.errorMessages?.[reason];
  if (typeof custom === 'string' && custom.trim()) return custom;
  if (
    reason === 'unsupported' &&
    !host.clipboard &&
    !detectSecureContext(host.ownerDocument?.defaultView)
  ) {
    return host.i18n.message('copyInsecureContext');
  }
  const key =
    reason === 'denied'
      ? 'copyDenied'
      : reason === 'unsupported'
        ? 'copyUnsupported'
        : reason === 'empty'
          ? 'copyEmpty'
          : 'copyFailed';
  return host.t(key);
}
/** Executes notify for WarCopyButton. */
export function notify(host: CopyButtonHost, text: string): void {
  host.removeToast?.();
  host.removeToast = host.toast
    ? host
        .feature<typeof Toast>('toast')
        ?.showToast(
          host.ownerDocument,
          text,
          host.toast,
          host.successDuration,
          { owner: host, nonce: host.nonce || undefined },
        )
    : undefined;
}
/** Executes say for WarCopyButton. */
export function say(host: CopyButtonHost, text: string): void {
  if (host.announceLevel === 'off' || !text) {
    if (host.announceLevel === 'off') host.announcement = '';
    return;
  }
  // Alternate a trailing no-break space so an identical repeat still changes the live region.
  host.flip = !host.flip;
  host.announcement = host.flip ? text : `${text}\u00A0`;
  host.emit('copy-button-announce', { message: text });
  host.activeClock.clearTimeout(host.announceTimer!);
  host.announceTimer = host.activeClock.setTimeout(
    () => (host.announcement = ''),
    3000,
  );
}
/** Executes succeed for WarCopyButton. */
export function succeed(
  host: CopyButtonHost,
  detail: WarCopySuccessDetail,
  source: WarCopySource,
  realText: string,
  itemOverride?: { item: WarCopyItem; key: string; index: number },
): void {
  host.count += 1;
  host.tip = host.computeSuccessTip();
  const verboseAnnouncement = computeMaskCfg(host, itemOverride, source, realText);
  const announcement = itemOverride
    ? `${itemOverride.item.label}: ${verboseAnnouncement}`
    : verboseAnnouncement;
  host.say(announcement);
  if (host.clearAfter > 0 && source !== 'image') {
    host.scheduleClear(realText);
  }
}

/** Computes mask cfg for succeed. */
function computeMaskCfg(host: CopyButtonHost, itemOverride: { item: WarCopyItem; key: string; index: number; } | undefined, source: string, realText: string) {
  const maskCfg = host.activeMask(itemOverride?.item);
  if (source === 'image') {
    host.previewShown = '';
  } else if (maskCfg && host.previewLength > 0) {
    host.previewShown = maskValue(realText, maskCfg);
  } else {
    host.previewShown = previewText(
      realText,
      host.previewLength,
      host.previewMask || host.isSensitiveFor(itemOverride?.item)
    );
  }
  if (itemOverride) {
    host.setItemState(itemOverride.key, 'success');
  }
  host.setState('success', true);
  host.notify(host.tip);
  let baseAnnouncement = host.successAnnouncement.trim();
  if (!baseAnnouncement) {
    if (host.unit && !host.successMessage.trim()) {
      const num = host.numericValue !== undefined
        ? host.numericValue
        : parseNormalizedNumber(host.value);
      if (num !== undefined) {
        const longUnit = formatCopyQuantity(num, {
          locale: host.effectiveLocale,
          unit: host.unit,
          unitSystem: host.unitSystem,
          numberingSystem: host.numberingSystem,
          numberFormat: host.numberFormat,
          unitDisplay: 'long',
        });
        baseAnnouncement = host.t('copyButtonCopiedValue', {
          value: longUnit,
        });
      }
    }
    if (!baseAnnouncement) baseAnnouncement = host.tip;
  }
  const verboseAnnouncement = host.announceLevel === 'verbose' && !host.successAnnouncement.trim()
    ? `${baseAnnouncement}. ${host.describe()}`
    : baseAnnouncement;
  return verboseAnnouncement;
}
