import { warnToast } from './toast-warnings.js';
import { plainText, WarToastHistory, type WarToastHistoryEntry, type WarToastHistoryFilter } from './toast-history.js';
import { composeAnnouncement } from './toast-announce.js';
import { bridgeDefaults, notifyNative } from './toast-native.js';
import type { WarToastOptions, WarToastSnapshot } from './toast-store-options.js';
import type { Item, WarToasterConfig, WarToastRestoreConfig, WarToastRestoreRecord } from './toast-store-config.js';
import { memoryRestore } from './toast-registry.js';
import type { ToasterStoreHost } from './toast-store-host.js';
import type { ToasterStore } from './toast-store-class.js';

/** Executes applyAnnounce for ToasterStore. */
export function applyAnnounce(host: ToasterStoreHost, input: WarToasterConfig['announce']): void {
  if (!input) return;
  const { minIntervalMs, maxBatch, summaryTemplate, ...rest } = input;
  host.announcer.configure({
    ...rest,
    ...(minIntervalMs !== undefined && { minAnnounceGap: minIntervalMs }),
    ...(maxBatch !== undefined && { batchThreshold: maxBatch }),
    ...(summaryTemplate !== undefined && { batchTemplate: summaryTemplate }),
  });
}

/** Executes announce for ToasterStore. */
export function announce(host: ToasterStoreHost, text: string, politeness: 'polite' | 'assertive' = 'polite'): void {
  host.announcer.announce(text, politeness);
}

/** Executes getHistory for ToasterStore. */
export function getHistory(host: ToasterStoreHost, filter?: WarToastHistoryFilter): WarToastHistoryEntry[] {
  return host.history.get(filter);
}

/** Executes getEntry for ToasterStore. */
export function getEntry(host: ToasterStoreHost, id: string): WarToastHistoryEntry | undefined {
  return host.history.getEntry(id);
}

/** Executes subscribeHistory for ToasterStore. */
export function subscribeHistory(host: ToasterStoreHost, listener: Parameters<WarToastHistory['subscribe']>[0],): () => void {
  return host.history.subscribe(listener);
}

/** Executes getUnreadCount for ToasterStore. */
export function getUnreadCount(host: ToasterStoreHost): number {
  return host.history.unreadCount;
}

/** Executes markRead for ToasterStore. */
export function markRead(host: ToasterStoreHost, ids: string | readonly string[]): number {
  return host.history.markRead(ids);
}

/** Executes markUnread for ToasterStore. */
export function markUnread(host: ToasterStoreHost, ids: string | readonly string[]): number {
  return host.history.markUnread(ids);
}

/** Executes markAllRead for ToasterStore. */
export function markAllRead(host: ToasterStoreHost): number {
  return host.history.markAllRead();
}

/** Executes clearHistory for ToasterStore. */
export function clearHistory(host: ToasterStoreHost, filter?: WarToastHistoryFilter): number {
  return host.history.clear(filter);
}

/** Executes removeEntry for ToasterStore. */
export function removeEntry(host: ToasterStoreHost, id: string): boolean {
  return host.history.remove(id);
}

/** Executes announceToast for ToasterStore. */
export function announceToast(host: ToasterStoreHost, item: Item): void {
  const snapshot = item.snapshot;
  const politeness =
    snapshot.politeness ??
    (snapshot.type === 'error' ? 'assertive' : 'polite');
  host.announcer.announce(
    composeAnnouncement(
      { ...snapshot, announceText: item.options.announceText },
      host.announcer.config,
    ),
    politeness,
    snapshot.id,
  );
}

/** Executes restoreConfig for ToasterStore. */
export function restoreConfig(host: ToasterStoreHost): WarToastRestoreConfig | undefined {
  const input = host.config.restore;
  if (!input) return undefined;
  return {
    enabled: true,
    storage: 'memory',
    storageKey: `war-toast-restore:${host.id}`,
    maxAgeMs: 0,
    all: false,
    ...(input === true ? {} : input),
  };
}

/** Executes restoreStore for ToasterStore. */
export function restoreStore(host: ToasterStoreHost, config: WarToastRestoreConfig,): Pick<Storage, 'getItem' | 'setItem'> {
  try {
    if (config.storage === 'session') return globalThis.sessionStorage;
    if (config.storage === 'local') return globalThis.localStorage;
  } catch {
    // Storage blocked: fall back to memory below.
  }
  return {
    getItem: (key) => memoryRestore.get(key) ?? null,
    setItem: (key, value) => void memoryRestore.set(key, value),
  };
}

/** Executes saveRestorable for ToasterStore. */
export function saveRestorable(host: ToasterStoreHost): void {
  const config = host.restoreConfig();
  if (!config?.enabled || host.leaving) return;
  const records: WarToastRestoreRecord[] = [];
  for (const item of host.items.values()) {
    if (!config.all && !item.options.restore && !item.options.persistent)
      continue;
    if (item.options.sensitive) continue;
    const left = host.getRemaining(item.snapshot.id) ?? item.remaining;
    records.push({
      id: item.snapshot.id,
      message: plainText(item.snapshot.message) ?? '',
      description: plainText(item.snapshot.description),
      type: item.snapshot.type,
      remaining: Number.isFinite(left) ? left : null,
      savedAt: host.clock.now(),
    });
  }
  try {
    host.restoreStore(config).setItem(
      config.storageKey,
      JSON.stringify(records),
    );
  } catch (error) {
    warnToast('WT-W011', `could not save toasts (${String(error)}).`);
  }
}

/** Executes restoreToasts for ToasterStore. */
export function restoreToasts(host: ToasterStoreHost): number {
  const config = host.restoreConfig();
  if (!config?.enabled || host.restored) return 0;
  host.restored = true;
  let records: WarToastRestoreRecord[] = [];
  try {
    records = JSON.parse(
      host.restoreStore(config).getItem(config.storageKey) ?? '[]',
    ) as WarToastRestoreRecord[];
  } catch {
    records = [];
  }
  let count = 0;
  const now = host.clock.now();
  for (const record of records) {
    const age = now - record.savedAt;
    if (config.maxAgeMs > 0 && age > config.maxAgeMs) continue;
    const left =
      record.remaining === null ? Infinity : record.remaining - age;
    if (left <= 0 || host.items.has(record.id)) continue;
    host.show(record.message, {
      id: record.id,
      type: record.type,
      description: record.description,
      duration: Number.isFinite(left) ? left : 0,
      restore: true,
    });
    config.onToastRestore?.(record);
    count++;
  }
  return count;
}

/** Executes nativeBridge for ToasterStore. */
export function nativeBridge(host: ToasterStoreHost, snapshot: WarToastSnapshot, options: WarToastOptions, id: string,): void {
  const bridge = host.config.notificationBridge;
  if (!options.native || !bridge?.enabled) return;
  const rules = { ...bridgeDefaults, ...bridge };
  const result = notifyNative(snapshot, rules);
  if (result === 'fallback' && rules.fallback === 'history-only') {
    host.remove(id, { reason: 'native-fallback' });
  }
}
