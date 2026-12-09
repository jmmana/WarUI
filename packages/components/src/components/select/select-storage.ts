/** What `war-select` can save and restore. */
export interface WarSelectState {
  value?: unknown;
  search?: string;
  recentSearches?: readonly string[];
  history?: readonly unknown[];
  open?: boolean;
}

export type WarSelectStateKey = keyof WarSelectState;

/** Own storage; `read` and `write` may be asynchronous. */
export interface WarSelectPersistAdapter {
  read(key: string): unknown;
  write(key: string, payload: unknown): unknown;
  clear(key: string): unknown;
  /** Reports changes made elsewhere; returns a function that stops. */
  subscribe?(key: string, changed: () => void): () => void;
}

export interface UrlSettings {
  encoding: 'repeat' | 'comma';
  history: 'replace' | 'push';
  multiple: boolean;
}

function webStorage(name: 'localStorage' | 'sessionStorage') {
  const store = () => globalThis[name];
  return {
    read: (key: string): unknown => {
      const text = store().getItem(key);
      return text === null ? undefined : (JSON.parse(text) as unknown);
    },
    write: (key: string, payload: unknown) =>
      store().setItem(key, JSON.stringify(payload)),
    clear: (key: string) => store().removeItem(key),
    subscribe: (key: string, changed: () => void) => {
      const listen = (event: StorageEvent) => {
        if (event.key === key && event.storageArea === store()) changed();
      };
      addEventListener('storage', listen);
      return () => removeEventListener('storage', listen);
    },
  } satisfies WarSelectPersistAdapter;
}

const memory = new Map<string, unknown>();

/** Keeps the value in a query parameter, as text. */
function url(settings: () => UrlSettings): WarSelectPersistAdapter {
  const set = (key: string, values: unknown[]) => {
    const { encoding, history: mode } = settings();
    const next = new URL(location.href);
    next.searchParams.delete(key);
    const texts = values.filter((v) => v !== null && v !== undefined);
    if (encoding === 'comma' && texts.length)
      next.searchParams.set(key, texts.map((v) => `${v as string}`).join(','));
    else for (const v of texts) next.searchParams.append(key, `${v as string}`);
    if (next.href === location.href) return;
    history[mode === 'push' ? 'pushState' : 'replaceState'](
      history.state,
      '',
      next,
    );
  };
  return {
    read: (key) => {
      const { encoding, multiple } = settings();
      let found = new URL(location.href).searchParams.getAll(key);
      if (!found.length) return undefined;
      if (encoding === 'comma') found = found.flatMap((v) => v.split(','));
      return { state: { value: multiple ? found : found[0] } };
    },
    write: (key, payload) => {
      const { value } = (payload as { state: WarSelectState }).state;
      set(key, Array.isArray(value) ? (value as unknown[]) : [value]);
    },
    clear: (key) => set(key, []),
    subscribe: (_key, changed) => {
      addEventListener('popstate', changed);
      return () => removeEventListener('popstate', changed);
    },
  };
}

export type WarSelectPersistTarget =
  'local' | 'session' | 'memory' | 'url' | WarSelectPersistAdapter;

export function persistAdapter(
  target: WarSelectPersistTarget,
  settings: () => UrlSettings,
): WarSelectPersistAdapter {
  if (typeof target === 'object') return target;
  if (target === 'url') return url(settings);
  if (target === 'memory')
    return {
      read: (key) => memory.get(key),
      write: (key, payload) => memory.set(key, structuredClone(payload)),
      clear: (key) => memory.delete(key),
    };
  return webStorage(target === 'session' ? 'sessionStorage' : 'localStorage');
}
