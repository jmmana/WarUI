import type { WarToastHistoryConfig } from './toast-history-types.js';

export const HISTORY_SCHEMA_VERSION = 1;

export const historyDefaults: WarToastHistoryConfig = {
  enabled: false,
  maxEntries: 100,
  storage: 'memory',
  storageKey: 'war-toast-history',
  writeDebounceMs: 250,
  loadTimeoutMs: 3000,
  ttlMs: 0,
  pruneIntervalMs: 60000,
  markReadOn: 'manual',
  sync: {
    enabled: false,
    channelName: 'war-toast-sync',
    dismiss: true,
    conflictStrategy: 'lww',
  },
};

/** Plain text of a toast message or description. */
export function plainText(content: unknown): string | undefined {
  if (content === undefined || content === null) return undefined;
  if (typeof content === 'string') return content;
  return (content as Node).textContent ?? '';
}
