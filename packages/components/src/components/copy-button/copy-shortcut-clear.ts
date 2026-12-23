import type { CopyButtonHost } from './copy-button-host.js';
import {
  formatAriaShortcut,
  parseShortcut,
  isTypingTarget,
  matchesShortcut,
  isNativeCopyConflict,
  detectSecureContext,
} from './copy-security.js';
import { loadFeature } from '../../base/features.js';
import type * as Clear from './features/clear.js';
import type {
  WarCopyInteractionDetail,
  WarCopyFormat,
} from './copy-button-types.js';
import { isMacPlatform } from './copy-support-persistence.js';
import { isSensitiveFor } from './copy-start.js';

/** Computes shortcutAriaLabel for WarCopyButton. */
export function getShortcutAriaLabel(host: CopyButtonHost): string | undefined {
  return host.parsedShortcut
    ? formatAriaShortcut(host.parsedShortcut, isMacPlatform(host))
    : undefined;
}
/** Executes syncShortcut for WarCopyButton. */
export function syncShortcut(host: CopyButtonHost): void {
  host.stopShortcutWatch?.();
  host.stopShortcutWatch = undefined;
  host.parsedShortcut = parseShortcut(host.shortcut);
  if (!host.parsedShortcut || !host.isConnected) return;
  const doc = host.ownerDocument;
  if (!doc) return;
  const listener = (event: KeyboardEvent): void => {
    if (
      !host.parsedShortcut ||
      !host.isConnected ||
      event.defaultPrevented ||
      host.confirmOpen
    ) {
      return;
    }
    if (isTypingTarget(event)) return;
    if (!matchesShortcut(event, host.parsedShortcut, isMacPlatform(host)))
      return;
    if (isNativeCopyConflict(host.parsedShortcut, doc)) return;
    if (host.blocked) {
      emitInteraction(host, {
        action: 'disabled-attempt',
        result: 'blocked',
        reason: host.isEmpty ? 'empty' : 'disabled',
        trigger: 'shortcut',
      });
      return;
    }
    event.preventDefault();
    host.userInitiated = true;
    host.nextTrigger = 'shortcut';
    void host.copy();
  };
  doc.addEventListener('keydown', listener);
  host.stopShortcutWatch = () => doc.removeEventListener('keydown', listener);
}
/** Emits an event without letting a listener error escape. */
export function emitSafeEvent<T>(
  host: CopyButtonHost,
  name: string,
  detail: T,
  options?: { cancelable?: boolean },
): boolean {
  try {
    return host.emit(name, detail, options);
  } catch {
    return true;
  }
}
/** Executes emitInteraction for WarCopyButton. */
export function emitInteraction(
  host: CopyButtonHost,
  info: Omit<
    WarCopyInteractionDetail,
    'format' | 'sensitive' | 'sequence' | 'timestamp'
  > & { format?: WarCopyFormat; sensitive?: boolean },
): void {
  const sensitive = info.sensitive ?? isSensitiveFor(host);
  host.interactionSeq += 1;
  const detail: WarCopyInteractionDetail = {
    action: info.action,
    ...(info.result !== undefined ? { result: info.result } : {}),
    format: info.format ?? host.format,
    ...(info.method !== undefined ? { method: info.method } : {}),
    ...(info.source !== undefined ? { source: info.source } : {}),
    ...(info.reason !== undefined ? { reason: info.reason } : {}),
    trigger: info.trigger,
    sensitive,
    ...(!sensitive && info.length !== undefined ? { length: info.length } : {}),
    ...(info.itemId !== undefined ? { itemId: info.itemId } : {}),
    sequence: host.interactionSeq,
    timestamp: Date.now(),
  };
  if (typeof host.interaction === 'function') {
    try {
      host.interaction(detail);
    } catch {
      // host callback errors must never break the component
    }
  }
  host.safeEmit('copy-interaction', detail);
}
/** Cancels the pending clipboard clear timer. */
export function applyClearTimerCancel(host: CopyButtonHost): void {
  clearTimeout(host.clearTimer);
  clearInterval(host.clearIntervalTimer);
  host.clearTimer = undefined;
  host.clearIntervalTimer = undefined;
  host.clearDeadline = 0;
  host.clearRemaining = 0;
  host.clearDeferredOnVisible = false;
  host.lastCopiedSecret = '';
  host.stopVisibilityWatch?.();
  host.stopVisibilityWatch = undefined;
}
/** Returns what the clearing code needs from the first load. */
function getClearCore(): Clear.ClearCore {
  return { detectSecureContext, applyClearTimerCancel, emitInteraction };
}

/** Schedules the clipboard clear, loading its code first if it is not there yet. */
export function handleClearRequest(host: CopyButtonHost, secretText: string): void {
  const loaded = host.feature<typeof Clear>('clear');
  if (loaded) return loaded.applyClearSchedule(host, secretText, getClearCore());
  applyClearTimerCancel(host);
  // A later copy, a reset or a removal replaces or drops this value.
  host.lastCopiedSecret = secretText;
  void loadFeature<typeof Clear>(host, 'clear').then((mod) => {
    if (host.lastCopiedSecret !== secretText || !host.isConnected) return;
    if (mod) return mod.applyClearSchedule(host, secretText, getClearCore());
    applyClearTimerCancel(host);
    host.say(host.i18n.message('copyClearFailed'));
    host.safeEmit('copy-clear', { cleared: false, reason: 'denied' });
  });
}
