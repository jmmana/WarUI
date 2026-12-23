import type { SwatchesHost } from './features.js';
import { type WarColorPickerSwatchEntry, colorKey, rec, num, cssHex, strOf } from './war-color-picker-swatches-internals.js';
import { isNoColor } from './war-color-picker-swatches-grid.js';
import { shown } from './war-color-picker-swatches-appearance.js';

export type Entry = WarColorPickerSwatchEntry;

interface Collections {
  recent: Entry[];
  recentProp: unknown;
  loaded: boolean;
  custom: Entry[];
  customProp: unknown;
  customInit?: boolean;
  removed?: { entry: Entry; index: number };
  wired: boolean;
}

const collections = new WeakMap<SwatchesHost, Collections>();

export const collectionsOf = (host: SwatchesHost) => {
  let c = collections.get(host);
  if (!c)
    collections.set(
      host,
      (c = {
        recent: [],
        recentProp: undefined,
        loaded: false,
        custom: [],
        customProp: undefined,
        wired: false,
      }),
    );
  return c;
};

export const keyOf = (host: SwatchesHost, entry: Entry): string | undefined => {
  const input =
    typeof entry === 'string' || !('color' in entry) ? entry : entry.color;
  const c = host.parseAny(input);
  return c ? colorKey({ h: c.h, s: c.s, v: c.v, a: c.a ?? 1 }) : undefined;
};

/** Recent colours: the controlled prop when given, else the session list trimmed to recentMax. */
export function recentsOf(host: SwatchesHost): Entry[] {
  const c = collectionsOf(host);
  wireRecents(host);
  const prop = rec(host).recentColors as Entry[] | undefined;
  const max = Math.max(0, Math.trunc(num(host, 'recentMax', 8)));
  return (prop ?? c.recent).slice(0, max);
}

function noteRecent(host: SwatchesHost): void {
  if (!rec(host).showRecent) return;
  if (rec(host).showNoColor && isNoColor(host)) return;
  const c = collectionsOf(host);
  const prop = rec(host).recentColors as Entry[] | undefined;
  const entry = cssHex(host.color);
  const key = colorKey(host.color);
  const list = [
    entry,
    ...(prop ?? c.recent).filter((e) => keyOf(host, e) !== key),
  ].slice(0, Math.max(0, Math.trunc(num(host, 'recentMax', 8))));
  if (!prop) c.recent = list;
  host.event('recentChange', { colors: list });
  void saveRecents(host, list);
  host.requestUpdate();
}

function wireRecents(host: SwatchesHost): void {
  const c = collectionsOf(host);
  if (c.wired) return;
  c.wired = true;
  const mode = () => strOf(rec(host).recentCommitOn, 'change');
  host.addEventListener(
    'valueChange',
    () => mode() === 'change' && noteRecent(host),
  );
  host.addEventListener(
    'swatchSelect',
    () => mode() === 'swatch' && queueMicrotask(() => noteRecent(host)),
  );
  void loadRecents(host);
  const win = host.ownerDocument.defaultView;
  win?.addEventListener('storage', (e) => {
    if (e.key === storageKey(host)) void loadRecents(host);
  });
}

const storageKey = (host: SwatchesHost) =>
  shown(rec(host).recentStorageKey, 'war-color-picker:recent');

interface Adapter {
  load(key: string): unknown;
  save(key: string, payload: unknown): unknown;
  clear(key: string): unknown;
}

/** Adapter chosen by recentStorage: memory (none), the string local, or a custom object. */
export function adapterOf(
  host: SwatchesHost,
  option = 'recentStorage',
): Adapter | undefined {
  const s = rec(host)[option];
  if (s && typeof s === 'object') return s as Adapter;
  if (s !== 'local') return undefined;
  const store = host.ownerDocument.defaultView?.localStorage;
  return {
    load: (k) => {
      const raw = store?.getItem(k);
      return raw ? (JSON.parse(raw) as unknown) : undefined;
    },
    save: (k, p) => store?.setItem(k, JSON.stringify(p)),
    clear: (k) => store?.removeItem(k),
  };
}

export const SCHEMA = 1;

async function loadRecents(host: SwatchesHost): Promise<void> {
  const adapter = adapterOf(host);
  if (!adapter) return;
  try {
    const payload = (await adapter.load(storageKey(host))) as
      { version?: number; colors?: unknown } | undefined;
    if (!payload) return;
    if (payload.version !== SCHEMA || !Array.isArray(payload.colors))
      throw new Error('Unsupported stored schema');
    collectionsOf(host).recent = payload.colors.filter(
      (e): e is string => typeof e === 'string' && Boolean(host.parseAny(e)),
    );
    host.requestUpdate();
  } catch (error) {
    collectionsOf(host).recent = [];
    host.event('storageError', { operation: 'load', error });
  }
}

async function saveRecents(host: SwatchesHost, list: Entry[]): Promise<void> {
  const adapter = adapterOf(host);
  if (!adapter) return;
  try {
    await adapter.save(storageKey(host), { version: SCHEMA, colors: list });
  } catch (error) {
    host.event('storageError', { operation: 'save', error });
  }
}

export function clearRecent(host: SwatchesHost): void {
  const c = collectionsOf(host);
  c.recent = [];
  host.event('recentChange', { colors: [] });
  const adapter = adapterOf(host);
  if (adapter)
    void Promise.resolve()
      .then(() => adapter.clear(storageKey(host)))
      .catch((error: unknown) =>
        host.event('storageError', { operation: 'clear', error }),
      );
  host.requestUpdate();
}
