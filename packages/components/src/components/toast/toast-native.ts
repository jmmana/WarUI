import type { WarToastSnapshot } from './toast-store.js';
import { plainText } from './toast-history.js';

export interface WarToastNotificationBridge {
  enabled: boolean;
  /** `hidden` sends only while the page is in the background. */
  when: 'hidden' | 'always';
  filter?: (toast: WarToastSnapshot) => boolean;
  /** Only one tab sends a given notification. */
  dedupeAcrossTabs: boolean;
  /** When the browser refuses: still show the toast, or only keep a history entry. */
  fallback: 'toast' | 'history-only';
  onNativeNotificationClick?: (toast: WarToastSnapshot) => void;
}

export interface WarToastBridgeCapabilities {
  supported: boolean;
  permission: NotificationPermission | 'unsupported';
  hidden: boolean;
}

export const bridgeDefaults: WarToastNotificationBridge = {
  enabled: false,
  when: 'hidden',
  dedupeAcrossTabs: true,
  fallback: 'toast',
};

type NotificationCtor = typeof Notification;
const ctor = (): NotificationCtor | undefined =>
  (globalThis as { Notification?: NotificationCtor }).Notification;

export function getNotificationPermission():
  NotificationPermission | 'unsupported' {
  return ctor()?.permission ?? 'unsupported';
}

/** Asks the browser; call it from a user gesture. */
export async function requestNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  const api = ctor();
  if (!api) return 'unsupported';
  return api.requestPermission();
}

export function getBridgeCapabilities(): WarToastBridgeCapabilities {
  return {
    supported: ctor() !== undefined,
    permission: getNotificationPermission(),
    hidden: typeof document !== 'undefined' && document.hidden,
  };
}

const seen = new Map<string, number>();
let channel: BroadcastChannel | undefined;

function listen(): void {
  if (channel || typeof BroadcastChannel !== 'function') return;
  channel = new BroadcastChannel('war-toast-native');
  channel.onmessage = (event: MessageEvent<{ tag: string }>) => {
    seen.set(event.data.tag, Date.now());
  };
}

export type WarToastBridgeResult = 'sent' | 'skipped' | 'fallback';

/** Sends a native notification for a toast when the rules allow it. */
export function notifyNative(
  toast: WarToastSnapshot,
  bridge: WarToastNotificationBridge,
): WarToastBridgeResult {
  if (!bridge.enabled) return 'skipped';
  if (bridge.filter && !bridge.filter(toast)) return 'skipped';
  const caps = getBridgeCapabilities();
  if (bridge.when === 'hidden' && !caps.hidden) return 'skipped';
  if (!caps.supported || caps.permission !== 'granted') return 'fallback';
  const tag = `war-toast:${toast.id}`;
  if (bridge.dedupeAcrossTabs) {
    listen();
    const last = seen.get(tag);
    if (last !== undefined && Date.now() - last < 3000) return 'skipped';
    seen.set(tag, Date.now());
    channel?.postMessage({ tag });
  }
  const Native = ctor()!;
  const note = new Native(plainText(toast.message) ?? '', {
    body: plainText(toast.description),
    tag,
  });
  note.onclick = () => {
    globalThis.focus?.();
    note.close();
    bridge.onNativeNotificationClick?.(toast);
  };
  return 'sent';
}
