/** Pure helpers for form serialization, undo history and persisted state. */

import type { TransferKey } from './transfer-model.js';

export type TransferSnapshot = Record<string, TransferKey[]>;

export interface TransferStorage {
  get(
    key: string,
  ): string | null | undefined | Promise<string | null | undefined>;
  set(key: string, value: string): void | Promise<void>;
  remove(key: string): void | Promise<void>;
}

export interface TransferHistoryEntry {
  before: TransferSnapshot;
  after: TransferSnapshot;
  label: string;
  time: number;
}

/** Serialize one list of keys into form entries. */
export function transferSerialize(
  name: string,
  keys: readonly unknown[],
  mode: 'repeat' | 'delimited' | 'json' = 'repeat',
  delimiter = ',',
): Array<[string, string]> {
  const text = keys.map((k) =>
    typeof k === 'object' ? JSON.stringify(k) : `${k as string | number}`,
  );
  if (mode === 'delimited')
    return text.length ? [[name, text.join(delimiter)]] : [];
  if (mode === 'json') return [[name, JSON.stringify(keys)]];
  return text.map((t) => [name, t]);
}

export const transferSignature = (s: TransferSnapshot): string =>
  JSON.stringify(s);

/** Bounded undo/redo stack with coalescing and transactions. */
export class TransferHistory {
  past: TransferHistoryEntry[] = [];
  future: TransferHistoryEntry[] = [];
  max = 100;
  coalesceMs = 0;
  #depth = 0;
  #txBefore: TransferSnapshot | undefined;

  get canUndo(): boolean {
    return this.past.length > 0;
  }
  get canRedo(): boolean {
    return this.future.length > 0;
  }
  get inTransaction(): boolean {
    return this.#depth > 0;
  }

  record(
    before: TransferSnapshot,
    after: TransferSnapshot,
    label: string,
    time: number,
  ): void {
    if (this.#depth > 0) return;
    this.future = [];
    const top = this.past[this.past.length - 1];
    if (top && this.coalesceMs > 0 && time - top.time <= this.coalesceMs) {
      top.after = after;
      top.time = time;
    } else this.past.push({ before, after, label, time });
    while (this.past.length > this.max) this.past.shift();
  }
  begin(before: TransferSnapshot): void {
    if (this.#depth++ === 0) this.#txBefore = before;
  }
  commit(after: TransferSnapshot, label: string, time: number): boolean {
    if (this.#depth === 0) return false;
    if (--this.#depth > 0) return true;
    const before = this.#txBefore ?? after;
    this.#txBefore = undefined;
    if (transferSignature(before) !== transferSignature(after)) {
      this.future = [];
      this.past.push({ before, after, label, time });
      while (this.past.length > this.max) this.past.shift();
    }
    return true;
  }
  undo(): TransferHistoryEntry | undefined {
    const e = this.past.pop();
    if (e) this.future.push(e);
    return e;
  }
  redo(): TransferHistoryEntry | undefined {
    const e = this.future.pop();
    if (e) this.past.push(e);
    return e;
  }
  clear(): void {
    this.past = [];
    this.future = [];
  }
}

export interface TransferEnvelope {
  version: number;
  savedAt: number;
  data: Record<string, unknown>;
}

export function transferEnvelopeParse(
  raw: string,
): TransferEnvelope | undefined {
  try {
    const o = JSON.parse(raw) as Partial<TransferEnvelope> | null;
    if (
      o &&
      typeof o === 'object' &&
      typeof o.savedAt === 'number' &&
      o.data &&
      typeof o.data === 'object'
    )
      return {
        version: typeof o.version === 'number' ? o.version : 1,
        savedAt: o.savedAt,
        data: o.data,
      };
  } catch {
    /* corrupt payload */
  }
  return undefined;
}

/** The default storage: localStorage when it is reachable. */
export function transferDefaultStorage(): TransferStorage | undefined {
  try {
    const ls = globalThis.localStorage as Storage | undefined;
    if (!ls) return undefined;
    return {
      get: (k) => ls.getItem(k),
      set: (k, v) => ls.setItem(k, v),
      remove: (k) => ls.removeItem(k),
    };
  } catch {
    return undefined;
  }
}
