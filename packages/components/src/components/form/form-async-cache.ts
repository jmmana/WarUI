/** The answers of async validators, by field, validator and value. */
import type { WarFormAsyncCache } from './form-async-types.js';

interface Entry {
  answer: unknown;
  at: number;
}

export class FormAsyncCache {
  readonly #fields = new Map<string, Map<string, Entry>[]>();

  /** The answer kept for a key; undefined when there is none, or it is old. */
  get(
    path: string,
    index: number,
    key: string | undefined,
    { ttlMs }: WarFormAsyncCache,
  ): Entry | undefined {
    if (key === undefined) return undefined;
    const entries = this.#fields.get(path)?.[index];
    const entry = entries?.get(key);
    if (!entry) return undefined;
    entries!.delete(key);
    if (ttlMs !== undefined && Date.now() - entry.at >= ttlMs) return undefined;
    // Set again: the order of the map is the order of use.
    entries!.set(key, entry);
    return entry;
  }

  set(
    path: string,
    index: number,
    key: string | undefined,
    answer: unknown,
    { maxEntries = 50 }: WarFormAsyncCache,
  ): void {
    if (key === undefined) return;
    const list = this.#fields.get(path) ?? [];
    this.#fields.set(path, list);
    const entries = (list[index] ??= new Map<string, Entry>());
    entries.delete(key);
    entries.set(key, { answer, at: Date.now() });
    for (const oldest of entries.keys()) {
      if (entries.size <= maxEntries) break;
      entries.delete(oldest);
    }
  }

  /** Forgets one field, or all of them. */
  clear(path?: string): void {
    if (path === undefined) this.#fields.clear();
    else this.#fields.delete(path);
  }
}
