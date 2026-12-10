export interface HistoryStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface PersistedHistory<TEntry> {
  readonly fingerprint: string;
  readonly undo: readonly TEntry[];
  readonly redo: readonly TEntry[];
}

export type HistoryRestoreResult<TEntry> =
  | {
      readonly status: 'restored';
      readonly undo: TEntry[];
      readonly redo: TEntry[];
    }
  | {
      readonly status: 'discarded';
      readonly reason: 'missing' | 'fingerprint-mismatch' | 'unreadable';
    };

export function createMemoryHistoryStorage(): HistoryStorage {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  };
}

/** FNV-1a over the ordered row ids, the schema version and the optional data hash. */
export function createDatasetFingerprint(input: {
  rowIds: readonly string[];
  schemaVersion: number | string;
  dataHash?: string;
}): string {
  let h = 0x811c9dc5;
  const feed = (text: string) => {
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    h ^= 0x1f;
  };
  for (const id of input.rowIds) feed(id);
  feed(String(input.schemaVersion));
  feed(input.dataHash ?? '');
  return `${input.rowIds.length}:${h.toString(16)}`;
}

/** Entries hold changes, not positions, and only the newest `maxEntries` are kept. */
export function saveHistory<TEntry>(
  storage: HistoryStorage,
  key: string,
  fingerprint: string,
  stacks: { undo: readonly TEntry[]; redo: readonly TEntry[] },
  maxEntries = 100,
): void {
  const payload: PersistedHistory<TEntry> = {
    fingerprint,
    undo: stacks.undo.slice(-maxEntries),
    redo: stacks.redo.slice(-maxEntries),
  };
  storage.setItem(key, JSON.stringify(payload));
}

const isList = (v: unknown): boolean => Array.isArray(v);

export function restoreHistory<TEntry>(
  storage: HistoryStorage,
  key: string,
  fingerprint: string,
): HistoryRestoreResult<TEntry> {
  const raw = storage.getItem(key);
  if (raw === null) return { status: 'discarded', reason: 'missing' };
  let parsed: PersistedHistory<TEntry>;
  try {
    parsed = JSON.parse(raw) as PersistedHistory<TEntry>;
    if (!isList(parsed.undo) || !isList(parsed.redo)) throw new Error('shape');
  } catch {
    storage.removeItem(key);
    return { status: 'discarded', reason: 'unreadable' };
  }
  if (parsed.fingerprint !== fingerprint) {
    storage.removeItem(key);
    return { status: 'discarded', reason: 'fingerprint-mismatch' };
  }
  return { status: 'restored', undo: [...parsed.undo], redo: [...parsed.redo] };
}
