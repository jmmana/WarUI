/** Pluggable storage adapters and autosave (DOCK-A01-F13, #288). */
import type { DockLayout } from './layout.js';

export interface DockStorageAdapter {
  read(key: string): string | null | Promise<string | null>;
  write(key: string, value: string): void | Promise<void>;
  remove(key: string): void | Promise<void>;
}

export function createMemoryAdapter(): DockStorageAdapter & {
  data: Map<string, string>;
} {
  const data = new Map<string, string>();
  return {
    data,
    read: (k) => data.get(k) ?? null,
    write: (k, v) => void data.set(k, v),
    remove: (k) => void data.delete(k),
  };
}

export interface LayoutStorage {
  saveToStorage(layout: DockLayout): Promise<boolean>;
  loadFromStorage(): Promise<DockLayout | null>;
  clear(): Promise<void>;
  /** Debounced save; call on every change. */
  autosave(layout: DockLayout): void;
  on(fn: (error: Error) => void): () => void;
}

export function createLayoutStorage(options: {
  adapter: DockStorageAdapter;
  storageKey?: string;
  debounceMs?: number;
}): LayoutStorage {
  const key = options.storageKey ?? 'war-dock-layout';
  const errors = new Set<(e: Error) => void>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const fail = (cause: unknown): false => {
    const e = cause instanceof Error ? cause : new Error(String(cause));
    errors.forEach((fn) => fn(e));
    return false;
  };
  const self: LayoutStorage = {
    async saveToStorage(layout) {
      try {
        await options.adapter.write(key, JSON.stringify(layout));
        return true;
      } catch (cause) {
        return fail(cause);
      }
    },
    async loadFromStorage() {
      try {
        const raw = await options.adapter.read(key);
        return raw === null ? null : (JSON.parse(raw) as DockLayout);
      } catch (cause) {
        fail(cause);
        return null;
      }
    },
    async clear() {
      try {
        await options.adapter.remove(key);
      } catch (cause) {
        fail(cause);
      }
    },
    autosave(layout) {
      if (timer !== undefined) clearTimeout(timer);
      timer = setTimeout(
        () => void self.saveToStorage(layout),
        options.debounceMs ?? 300,
      );
    },
    on(fn) {
      errors.add(fn);
      return () => void errors.delete(fn);
    },
  };
  return self;
}
