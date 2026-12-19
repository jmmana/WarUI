import type { WarToastClock } from './toast-store.js';
import type { WarToastHistory } from './toast-history.js';
import type { WarToastHistoryEntry, WarToastHistoryChange, WarToastSyncMessage } from './toast-history-types.js';

/** Private and protected members of WarToastHistory used by the split modules. */
export interface ToastHistoryInternals {
  emit(change: WarToastHistoryChange): void;
  clock: () => WarToastClock;
  list: WarToastHistoryEntry[];
  listeners: Set<(change: WarToastHistoryChange) => void>;
  write: ReturnType<typeof setTimeout> | undefined;
  prune: ReturnType<typeof setTimeout> | undefined;
  channel: BroadcastChannel | undefined;
  tabId: string;
  ticks: number;
  remoteDismiss: ((id: string) => void) | undefined;
  insert(entry: WarToastHistoryEntry): void;
  setRead(ids: readonly string[], read: boolean): number;
  changed(change: WarToastHistoryChange): void;
  expire(): void;
  schedulePrune(): void;
  storageObject(): Storage | undefined;
  persist(): void;
  hydrate(): void;
  connect(): void;
  post(message: Omit<WarToastSyncMessage, 'tabId' | 'clock'>): void;
  receive(message: WarToastSyncMessage): void;
}

/** WarToastHistory as the split modules see it: public members plus ToastHistoryInternals. */
export type ToastHistoryHost = Pick<WarToastHistory, keyof WarToastHistory> & ToastHistoryInternals;

/** Gives the split modules typed access to the element's private members. */
export function getToastHistoryHost(element: WarToastHistory): ToastHistoryHost {
  return element as unknown as ToastHistoryHost;
}
