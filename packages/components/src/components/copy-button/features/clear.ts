/**
 * Clears the clipboard `clearAfter` milliseconds after a copy, unless it changed.
 * Loaded when `clearAfter` is set.
 */
import type { CopyButtonHost } from '../copy-button-host.js';
import type { detectSecureContext } from '../copy-security.js';
import type { applyClearTimerCancel, emitInteraction } from '../copy-shortcut-clear.js';

/** What the component hands this code, so it imports nothing from the first load. */
export interface ClearCore {
  detectSecureContext: typeof detectSecureContext;
  applyClearTimerCancel: typeof applyClearTimerCancel;
  emitInteraction: typeof emitInteraction;
}

// Set by `applyClearSchedule`, the only way a clearing starts.
let core: ClearCore;

/** Schedules the clipboard clear after a secret copy. */
export function applyClearSchedule(host: CopyButtonHost, secretText: string, deps: ClearCore): void {
  core = deps;
  core.applyClearTimerCancel(host);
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
    core.applyClearTimerCancel(host);
    return;
  }
  const doc = host.ownerDocument;
  if (doc?.visibilityState === 'hidden') {
    host.clearRemaining = 0;
    host.clearDeferredOnVisible = true;
    host.safeEmit('copy-clear', { cleared: false, reason: 'hidden' });
    core.emitInteraction(host, {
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
  core.applyClearTimerCancel(host);
  const win = host.ownerDocument?.defaultView;
  const clipboard =
    host.clipboard ??
    (core.detectSecureContext(win) ? win?.navigator?.clipboard : undefined);
  if (clipboard?.readText) {
    try {
      const current = await clipboard.readText();
      if (current !== expected) {
        host.say(host.i18n.message('copyClearSkipped'));
        host.safeEmit('copy-clear', { cleared: false, reason: 'changed' });
        core.emitInteraction(host, {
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
    core.emitInteraction(host, {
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
    core.emitInteraction(host, {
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
    core.emitInteraction(host, {
      action: 'clear',
      result: 'error',
      reason: 'denied',
      trigger: 'api',
    });
  }
}
