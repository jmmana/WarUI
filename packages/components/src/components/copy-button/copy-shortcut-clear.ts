import type { CopyButtonHost } from './copy-button-host.js';
import {
  formatAriaShortcut,
  parseShortcut,
  isTypingTarget,
  matchesShortcut,
  isNativeCopyConflict,
  detectSecureContext,
} from './copy-security.js';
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
/** Schedules the clipboard clear after a secret copy. */
export function applyClearSchedule(host: CopyButtonHost, secretText: string): void {
  applyClearTimerCancel(host);
  const duration = host.clearAfter;
  if (!Number.isFinite(duration) || duration <= 0) return;
  const ms = Math.max(1, Math.floor(duration));
  host.lastCopiedSecret = secretText;
  host.clearDeadline = Date.now() + ms;
  host.clearRemaining = Math.max(1, Math.ceil(ms / 1000));
  host.clearIntervalTimer = setInterval(() => {
    const remaining = host.clearDeadline - Date.now();
    host.clearRemaining = remaining > 0 ? Math.ceil(remaining / 1000) : 0;
  }, 1000);
  host.clearTimer = setTimeout(() => {
    void handleClearElapsed(host);
  }, ms);
}
/** Executes handleClearElapsed for WarCopyButton. */
export async function handleClearElapsed(host: CopyButtonHost): Promise<void> {
  clearTimeout(host.clearTimer);
  clearInterval(host.clearIntervalTimer);
  host.clearTimer = undefined;
  host.clearIntervalTimer = undefined;
  if (host.disconnectedDuringWork) {
    applyClearTimerCancel(host);
    return;
  }
  const doc = host.ownerDocument;
  if (doc?.visibilityState === 'hidden') {
    host.clearRemaining = 0;
    host.clearDeferredOnVisible = true;
    host.safeEmit('copy-clear', { cleared: false, reason: 'hidden' });
    emitInteraction(host, {
      action: 'clear',
      result: 'canceled',
      reason: 'hidden',
      trigger: 'api',
    });
    host.stopVisibilityWatch?.();
    const onVisible = (): void => {
      if (doc.visibilityState !== 'visible') return;
      host.stopVisibilityWatch?.();
      host.stopVisibilityWatch = undefined;
      if (host.clearDeferredOnVisible) {
        void applyClipboardClear(host);
      }
    };
    doc.addEventListener('visibilitychange', onVisible);
    host.stopVisibilityWatch = () =>
      doc.removeEventListener('visibilitychange', onVisible);
    return;
  }
  await applyClipboardClear(host);
}
/** Clears the clipboard and reports the result. */
export async function applyClipboardClear(
  host: CopyButtonHost,
): Promise<void> {
  const expected = host.lastCopiedSecret;
  applyClearTimerCancel(host);
  const win = host.ownerDocument?.defaultView;
  const clipboard =
    host.clipboard ??
    (detectSecureContext(win) ? win?.navigator?.clipboard : undefined);
  if (clipboard?.readText) {
    try {
      const current = await clipboard.readText();
      if (current !== expected) {
        host.say(host.i18n.message('copyClearSkipped'));
        host.safeEmit('copy-clear', { cleared: false, reason: 'changed' });
        emitInteraction(host, {
          action: 'clear',
          result: 'canceled',
          reason: 'changed',
          trigger: 'api',
        });
        return;
      }
    } catch {
      // readText permission may not be granted while writeText works
    }
  }
  if (!clipboard?.writeText) {
    host.say(host.i18n.message('copyClearFailed'));
    host.safeEmit('copy-clear', { cleared: false, reason: 'denied' });
    emitInteraction(host, {
      action: 'clear',
      result: 'error',
      reason: 'denied',
      trigger: 'api',
    });
    return;
  }
  await applyPerformClipboardClear(clipboard, host);
}

/** Applies perform clipboard clear for performClipboardClear. */
async function applyPerformClipboardClear(clipboard: Pick<Clipboard, "writeText">, host: CopyButtonHost) {
  try {
    await clipboard.writeText('');
    host.say(host.i18n.message('copyCleared'));
    host.safeEmit('copy-clear', { cleared: true });
    emitInteraction(host, {
      action: 'clear',
      result: 'success',
      trigger: 'api',
    });
  } catch (error) {
    host.say(host.i18n.message('copyClearFailed'));
    host.safeEmit('copy-clear', {
      cleared: false,
      reason: 'denied',
      error,
    });
    emitInteraction(host, {
      action: 'clear',
      result: 'error',
      reason: 'denied',
      trigger: 'api',
    });
  }
}
