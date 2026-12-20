/** Programmatic API helpers for WarMultiSelect: state snapshots, persistence, url codecs, machine (pure). */

export interface MultiSelectSnapshot {
  schemaVersion: number;
  value?: readonly unknown[];
  query?: string;
  open?: boolean;
  scroll?: number;
}

/** Keeps or drops snapshot fields by include and exclude lists. */
export function multiSelectPickState(
  full: MultiSelectSnapshot,
  include?: readonly string[],
  exclude?: readonly string[],
): MultiSelectSnapshot {
  const out: Record<string, unknown> = { schemaVersion: full.schemaVersion };
  for (const [k, v] of Object.entries(full)) {
    if (k === 'schemaVersion') continue;
    if (include && !include.includes(k)) continue;
    if (exclude?.includes(k)) continue;
    out[k] = v;
  }
  return out as unknown as MultiSelectSnapshot;
}

/** Upgrades an older snapshot step by step with the given migrate function. */
export function multiSelectMigrate(
  snapshot: MultiSelectSnapshot,
  current: number,
  migrate?: (from: number, snap: MultiSelectSnapshot) => MultiSelectSnapshot,
): MultiSelectSnapshot {
  let snap = snapshot;
  while (snap.schemaVersion < current && migrate) {
    const next = migrate(snap.schemaVersion, snap);
    if (next.schemaVersion <= snap.schemaVersion) break;
    snap = next;
  }
  return snap;
}

export interface MultiSelectStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** In-memory storage adapter (tests, sessions that must not survive a reload). */
export function multiSelectMemoryStorage(): MultiSelectStorage {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  };
}

/** Writes a snapshot with a time stamp so a ttl can expire it. */
export function multiSelectPersistWrite(
  storage: MultiSelectStorage,
  key: string,
  snapshot: MultiSelectSnapshot,
  now = Date.now(),
): void {
  storage.setItem(key, JSON.stringify({ at: now, snapshot }));
}

/** Reads a persisted snapshot; undefined when absent, corrupt or older than ttlSeconds. */
export function multiSelectPersistRead(
  storage: MultiSelectStorage,
  key: string,
  ttlSeconds = 0,
  now = Date.now(),
): MultiSelectSnapshot | undefined {
  try {
    const raw = storage.getItem(key);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as {
      at: number;
      snapshot: MultiSelectSnapshot;
    };
    if (ttlSeconds > 0 && now - parsed.at > ttlSeconds * 1000) return undefined;
    return parsed.snapshot;
  } catch {
    return undefined;
  }
}

export type MultiSelectUrlCodec = 'csv' | 'json' | 'base64';

/** Encodes values for a url parameter. */
export function multiSelectUrlEncode(
  values: readonly unknown[],
  codec: MultiSelectUrlCodec = 'csv',
): string {
  if (codec === 'json') return encodeURIComponent(JSON.stringify(values));
  if (codec === 'base64')
    return btoa(unescape(encodeURIComponent(JSON.stringify(values))));
  return values.map((v) => encodeURIComponent(String(v))).join(',');
}

/** Decodes a url parameter back to values; an empty or corrupt text gives an empty list. */
export function multiSelectUrlDecode(
  text: string,
  codec: MultiSelectUrlCodec = 'csv',
): unknown[] {
  if (text === '') return [];
  try {
    if (codec === 'json')
      return JSON.parse(decodeURIComponent(text)) as unknown[];
    if (codec === 'base64')
      return JSON.parse(decodeURIComponent(escape(atob(text)))) as unknown[];
    return text.split(',').map((t) => decodeURIComponent(t));
  } catch {
    return [];
  }
}

/** Shallow equality for subscription selectors. */
export function multiSelectShallowEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  return (
    ka.length === kb.length &&
    ka.every((k) =>
      Object.is(
        (a as Record<string, unknown>)[k],
        (b as Record<string, unknown>)[k],
      ),
    )
  );
}

/** Calls listener with the selected slice only when it changed. */
export class MultiSelectStore<S> {
  private readonly subs = new Set<() => void>();
  constructor(private readonly read: () => S) {}
  subscribe<T>(
    listener: (slice: T) => void,
    selector: (state: S) => T = (s) => s as unknown as T,
    equal: (a: T, b: T) => boolean = Object.is,
  ): () => void {
    let last = selector(this.read());
    const sub = (): void => {
      const next = selector(this.read());
      if (equal(last, next)) return;
      last = next;
      listener(next);
    };
    this.subs.add(sub);
    return () => void this.subs.delete(sub);
  }
  notify(): void {
    for (const s of [...this.subs]) s();
  }
}

export * from './ms-machine.js';
