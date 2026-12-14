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

export type MultiSelectMachineState = 'idle' | 'focused' | 'open' | 'loading';
export type MultiSelectMachineEvent =
  | 'FOCUS'
  | 'BLUR'
  | 'OPEN'
  | 'CLOSE'
  | 'TYPE'
  | 'SELECT'
  | 'LOAD_OK'
  | 'LOAD_FAIL';

export interface MultiSelectMachineContext {
  selected: number;
  query: string;
  error: boolean;
  maxSelected: number;
}

export interface MultiSelectTransition {
  from: MultiSelectMachineState;
  event: MultiSelectMachineEvent;
  to: MultiSelectMachineState;
  at: number;
}

export interface MultiSelectMachineExtension {
  guards?: Record<
    string,
    (ctx: MultiSelectMachineContext, event: MultiSelectMachineEvent) => boolean
  >;
  actions?: Record<
    string,
    (ctx: MultiSelectMachineContext, event: MultiSelectMachineEvent) => void
  >;
  /** Event to action names run after the transition. */
  on?: Partial<Record<MultiSelectMachineEvent, readonly string[]>>;
  /** Event to a guard name; when it returns false the event is ignored. */
  guard?: Partial<Record<MultiSelectMachineEvent, string>>;
}

const MACHINE_TABLE: Record<
  MultiSelectMachineState,
  Partial<Record<MultiSelectMachineEvent, MultiSelectMachineState>>
> = {
  idle: { FOCUS: 'focused' },
  focused: { BLUR: 'idle', OPEN: 'open', TYPE: 'open' },
  open: { CLOSE: 'focused', BLUR: 'idle', TYPE: 'loading', SELECT: 'open' },
  loading: {
    LOAD_OK: 'open',
    LOAD_FAIL: 'open',
    CLOSE: 'focused',
    BLUR: 'idle',
  },
};

/** Headless state machine behind the field; usable without any UI. */
export function createMultiSelectMachine(
  config: { maxSelected?: number } = {},
) {
  let state: MultiSelectMachineState = 'idle';
  const context: MultiSelectMachineContext = {
    selected: 0,
    query: '',
    error: false,
    maxSelected: config.maxSelected ?? Infinity,
  };
  const log: MultiSelectTransition[] = [];
  const watchers = new Set<(t: MultiSelectTransition) => void>();
  const extensions: MultiSelectMachineExtension[] = [];
  const views = new Set<() => void>();
  const machine = {
    states: Object.keys(MACHINE_TABLE) as MultiSelectMachineState[],
    events: [
      'FOCUS',
      'BLUR',
      'OPEN',
      'CLOSE',
      'TYPE',
      'SELECT',
      'LOAD_OK',
      'LOAD_FAIL',
    ] as MultiSelectMachineEvent[],
    send(event: MultiSelectMachineEvent): MultiSelectMachineState {
      for (const x of extensions) {
        const g = x.guard?.[event];
        if (g && x.guards?.[g] && !x.guards[g](context, event)) return state;
      }
      if (event === 'SELECT' && context.selected >= context.maxSelected)
        return state;
      const to = MACHINE_TABLE[state][event];
      if (!to) return state;
      const from = state;
      if (event === 'SELECT') context.selected++;
      if (event === 'TYPE') context.query += 'x';
      if (event === 'LOAD_FAIL') context.error = true;
      if (event === 'LOAD_OK') context.error = false;
      state = to;
      for (const x of extensions)
        for (const name of x.on?.[event] ?? [])
          x.actions?.[name]?.(context, event);
      const t = { from, event, to: state, at: log.length };
      log.push(t);
      watchers.forEach((w) => w(t));
      views.forEach((v) => v());
      return state;
    },
    getSnapshot: () => ({ state, context: { ...context } }),
    inspect(cb: (t: MultiSelectTransition) => void): () => void {
      watchers.add(cb);
      return () => void watchers.delete(cb);
    },
    extend(ext: MultiSelectMachineExtension): void {
      extensions.push(ext);
    },
    connect(view: () => void): () => void {
      views.add(view);
      return () => void views.delete(view);
    },
    get log(): readonly MultiSelectTransition[] {
      return log;
    },
  };
  return machine;
}

export type MultiSelectMachine = ReturnType<typeof createMultiSelectMachine>;
