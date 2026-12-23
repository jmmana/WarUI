import { html, nothing, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import {
  commitSelection,
  getSelectionModel,
  selectEntireDataset,
  type WarDataViewSelectionModel,
  type WarDataViewSelectionOptions,
} from './selection.js';

type Key = string | number;

export interface WarDataViewSelectionRestored {
  restored: number;
  missing: number;
}

declare module './selection.js' {
  interface WarDataViewSelectionOptions {
    /** Opt-in; nothing is stored by default and nothing leaves the browser. */
    selectionPersistence?: 'off' | 'url' | 'session';
    persistenceKey?: string;
    /** Collapses runs of consecutive integer keys into ranges. */
    compressKeys?: boolean;
    urlMaxLength?: number;
    serializeSelection?: (model: WarDataViewSelectionModel) => string;
    deserializeSelection?: (text: string) => WarDataViewSelectionModel | null;
    onSelectionRestored?: (result: WarDataViewSelectionRestored) => void;
  }
}

interface PersistHost extends HTMLElement {
  selectedKeys: Key[];
  selectionOptions?: WarDataViewSelectionOptions;
  getItemByKey?(key: Key): unknown;
  visibleKeys(): Key[];
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

const restored = new WeakMap<object, string>();
const written = new WeakMap<object, string>();

const pack = (keys: Key[], compress: boolean): (Key | string)[] => {
  if (!compress) return keys;
  const numbers = keys.every((key) => Number.isInteger(key));
  if (!numbers) return keys;
  const sorted = [...(keys as number[])].sort((a, b) => a - b);
  const out: string[] = [];
  for (let i = 0; i < sorted.length;) {
    let j = i;
    while (sorted[j + 1] === sorted[j]! + 1) j++;
    out.push(j > i ? `${sorted[i]}-${sorted[j]}` : String(sorted[i]));
    i = j + 1;
  }
  return out.map((entry) => `n${entry}`);
};

const unpack = (entries: unknown[]): Key[] =>
  entries.flatMap((entry) => {
    if (typeof entry === 'string' && /^n-?\d+-\d+$/.test(entry)) {
      const [a, b] = entry
        .slice(1)
        .split(/(?<=\d)-/)
        .map(Number);
      return Array.from({ length: b! - a! + 1 }, (_, i) => a! + i);
    }
    if (typeof entry === 'string' && /^n-?\d+$/.test(entry))
      return [Number(entry.slice(1))];
    return typeof entry === 'string' || typeof entry === 'number'
      ? [entry]
      : [];
  });

export function serializeModel(
  model: WarDataViewSelectionModel,
  compress = false,
  total?: number,
): string {
  return JSON.stringify(
    model.mode === 'exclude'
      ? { m: 'x', x: pack(model.excludedKeys, compress), t: total }
      : { m: 'i', k: pack(model.keys, compress) },
  );
}

export function deserializeModel(
  text: string,
): WarDataViewSelectionModel | null {
  try {
    const data = JSON.parse(text) as {
      m?: string;
      k?: unknown[];
      x?: unknown[];
    };
    if (data.m === 'x' && Array.isArray(data.x)) {
      const excludedKeys = unpack(data.x);
      return { mode: 'exclude', keys: [], excludedKeys, count: 0 };
    }
    if (data.m === 'i' && Array.isArray(data.k)) {
      const keys = unpack(data.k);
      return { mode: 'include', keys, excludedKeys: [], count: keys.length };
    }
  } catch {
    return null;
  }
  return null;
}

const storageKey = (host: PersistHost): string =>
  host.selectionOptions?.persistenceKey ?? 'war-selection';

function read(host: PersistHost): string | null {
  const options = host.selectionOptions;
  try {
    return options?.selectionPersistence === 'url'
      ? new URLSearchParams(window.location.search).get(storageKey(host))
      : window.sessionStorage.getItem(storageKey(host));
  } catch {
    return null;
  }
}

function write(host: PersistHost, text: string): void {
  const options = host.selectionOptions;
  try {
    if (options?.selectionPersistence === 'url') {
      const url = new URL(window.location.href);
      url.searchParams.set(storageKey(host), text);
      const cap = options.urlMaxLength ?? 1800;
      if (url.toString().length > cap) {
        host.emit('selection-persist-warning', {
          length: url.toString().length,
          cap,
        });
        return;
      }
      window.history.replaceState(window.history.state, '', url);
    } else window.sessionStorage.setItem(storageKey(host), text);
  } catch {
    /* storage unavailable: persistence is best effort */
  }
}

/** Restores once, then writes after every change. */
export function syncPersistence(host: PersistHost): void {
  const options = host.selectionOptions;
  const mode = options?.selectionPersistence;
  if (!options || !mode || mode === 'off') return;
  if (!restored.has(host)) {
    if (!host.visibleKeys().length) return;
    const text = read(host);
    restored.set(host, '');
    const model = text
      ? (options.deserializeSelection ?? deserializeModel)(text)
      : null;
    if (model) {
      const present = (key: Key): boolean =>
        host.getItemByKey?.(key) !== undefined;
      const keys = model.mode === 'exclude' ? model.excludedKeys : model.keys;
      const missing = keys.filter((key) => !present(key)).length;
      if (model.mode === 'exclude') {
        selectEntireDataset(host as never);
        commitSelection(
          host as never,
          host.selectedKeys.filter((key) => !model.excludedKeys.includes(key)),
          'api',
          'restore',
        );
      } else
        commitSelection(host as never, keys.filter(present), 'api', 'restore');
      const result = {
        restored:
          model.mode === 'exclude'
            ? host.selectedKeys.length
            : keys.length - missing,
        missing,
      };
      restored.set(host, `${result.restored} items restored as selected`);
      options.onSelectionRestored?.(result);
      host.emit('selection-restored', result);
      host.requestUpdate();
    }
    written.set(host, text ?? '');
    return;
  }
  computeModel(host, options);
}

/** Computes model for syncPersistence. */
function computeModel(host: PersistHost, options: WarDataViewSelectionOptions) {
  const model = getSelectionModel(host as never);
  const text = (
    options.serializeSelection ??
    ((m) => serializeModel(m, options.compressKeys))
  )(model);
  if (text !== written.get(host)) {
    written.set(host, text);
    write(host, text);
  }
}

export function renderRestoreNotice(
  host: PersistHost,
): TemplateResult | typeof nothing {
  const text = restored.get(host);
  return text
    ? html`<span role="status" part="restore-notice">${text}</span>`
    : nothing;
}

const base = dataViewFeatures.syncSelection;
registerDataViewFeatures({
  syncSelection: (host: PersistHost) => {
    base?.(host as never);
    syncPersistence(host);
  },
  renderRestoreNotice: renderRestoreNotice,
  serializeSelection: serializeModel,
  deserializeSelection: deserializeModel,
});
