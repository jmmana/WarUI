export interface QueuedEdit {
  readonly id: string;
  readonly rowId: string;
  readonly changes: Record<string, unknown>;
  readonly queuedAt: number;
  readonly attempts: number;
}

export interface OfflineQueueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface OfflineQueueOptions {
  readonly send: (edit: QueuedEdit) => Promise<void>;
  readonly storage?: OfflineQueueStorage;
  readonly storageKey?: string;
  /** A rejected send with `permanent: true` is dropped instead of retried. */
  readonly isPermanent?: (error: unknown) => boolean;
  readonly now?: () => number;
}

export interface OfflineQueue {
  enqueue(rowId: string, changes: Record<string, unknown>): QueuedEdit;
  /** Sends queued edits in order. Stops at the first transient failure and keeps it for the next try. */
  flush(): Promise<{ sent: number; dropped: QueuedEdit[]; remaining: number }>;
  readonly items: readonly QueuedEdit[];
  clear(): void;
}

/** Edits made offline wait in order, survive a reload when storage is given, and are sent when back online. */
export function createOfflineQueue(options: OfflineQueueOptions): OfflineQueue {
  const key = options.storageKey ?? 'war-grid-offline-queue';
  const now = options.now ?? Date.now;
  let items: QueuedEdit[] = [];
  let counter = 0;
  if (options.storage) {
    try {
      const raw = options.storage.getItem(key);
      if (raw)
        items = (JSON.parse(raw) as QueuedEdit[]).filter(
          (e) => typeof e.id === 'string' && typeof e.rowId === 'string',
        );
      counter = items.length;
    } catch {
      items = [];
    }
  }
  const save = () => options.storage?.setItem(key, JSON.stringify(items));
  let flushing:
    | Promise<{ sent: number; dropped: QueuedEdit[]; remaining: number }>
    | undefined;
  const run = async () => {
    let sent = 0;
    const dropped: QueuedEdit[] = [];
    while (items.length) {
      const head = items[0]!;
      try {
        await options.send(head);
        items = items.slice(1);
        sent++;
      } catch (error) {
        if (options.isPermanent?.(error)) {
          items = items.slice(1);
          dropped.push(head);
        } else {
          items = [{ ...head, attempts: head.attempts + 1 }, ...items.slice(1)];
          save();
          break;
        }
      }
      save();
    }
    return { sent, dropped, remaining: items.length };
  };
  return {
    enqueue(rowId, changes) {
      const edit: QueuedEdit = {
        id: `${String(now())}-${String(++counter)}`,
        rowId,
        changes,
        queuedAt: now(),
        attempts: 0,
      };
      items = [...items, edit];
      save();
      return edit;
    },
    flush() {
      flushing ??= run().finally(() => (flushing = undefined));
      return flushing;
    },
    get items() {
      return items;
    },
    clear() {
      items = [];
      save();
    },
  };
}
