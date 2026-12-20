import type * as Layout from './features/layout.js';
import type { ModalHost } from './modal-host.js';
import type { WarModal } from './war-modal.js';

/** Executes store for WarModal. */
export function store(host: ModalHost, name: string, value?: string | null): string | null {
  if (!host.persistKey) return null;
  const key = `war-modal:${host.persistKey}:${name}`;
  try {
    const storage =
      host.storage ?? host.ownerDocument.defaultView?.localStorage;
    if (value === undefined) return storage?.getItem(key) ?? null;
    if (value === null) storage?.removeItem(key);
    else storage?.setItem(key, value);
  } catch {
    // Storage can be unavailable (privacy modes, sandboxed frames).
  }
  return null;
}

/** Executes startTimer for WarModal. */
export function startTimer(host: ModalHost): void {
  host.stopTimer();
  if (host.autoClose <= 0) return;
  host.left = host.autoClose;
  host.ticking = setInterval(() => {
    if (
      host.held ||
      host.paused ||
      host.ownerDocument.visibilityState === 'hidden'
    )
      return;
    host.left -= 250;
    if (host.left <= 0) {
      host.stopTimer();
      host.dismiss('timeout');
    } else host.requestUpdate();
  }, 250);
  host.requestUpdate();
}

/** Executes stopTimer for WarModal. */
export function stopTimer(host: ModalHost): void {
  clearInterval(host.ticking);
  host.ticking = undefined;
  host.held = false;
}

/** Executes hold for WarModal. */
export function hold(host: ModalHost, value: boolean): void {
  if (!host.noPauseOnHover) host.held = value;
}

/** Executes attention for WarModal. */
export function attention(host: ModalHost): void {
  if (!host.dialog) return;
  host.dialog.dataset.attention = '';
  void host.dialog.offsetWidth;
  host.dialog.dataset.attention = host.attentionEffect;
  host.cue = true;
  host.say(host.text('attention'));
  host.requestUpdate();
}

/** Executes refresh for WarModal. */
export function refresh(host: ModalHost, patch: Partial<WarModal>): Promise<boolean> {
  Object.assign(host, patch);
  return host.updateComplete;
}

/** Executes pause for WarModal. */
export function pause(host: ModalHost): void {
  host.paused = true;
  host.requestUpdate();
}

/** Executes resume for WarModal. */
export function resume(host: ModalHost): void {
  host.paused = false;
  host.requestUpdate();
}

/** Executes destroy for WarModal. */
export function destroy(host: ModalHost): void {
  host.open = false;
  host.settle('api', '');
  host.remove();
  host.feature<typeof Layout>('layout')?.leavePortal(host as unknown as WarModal);
  host.home = undefined;
  host.remove();
}

/** Executes suppressed for WarModal. */
export function suppressed(host: ModalHost): boolean {
  const until = host.store('dismissed');
  return until !== null && (until === '0' || Number(until) > host.now());
}

/** Executes remember for WarModal. */
export function remember(host: ModalHost): void {
  host.store(
    'dismissed',
    host.dismissDays > 0
      ? String(host.now() + host.dismissDays * 86400000)
      : '0',
  );
}

/** Executes forget for WarModal. */
export function forget(host: ModalHost): void {
  host.store('dismissed', null);
  host.never = false;
}
