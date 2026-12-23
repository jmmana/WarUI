import { cssLength } from './card-layout.js';
import { MAX_STAGGER_SPAN } from './card-group-content.js';

// Staggered animation

/** Start delay of each card; the last one never starts later than `MAX_STAGGER_SPAN`. */
export function getStaggerDelays(count: number, step: number): number[] {
  const size = Number.isFinite(step) && step > 0 ? step : 0;
  const scaled =
    count > 1 && size * (count - 1) > MAX_STAGGER_SPAN
      ? MAX_STAGGER_SPAN / (count - 1)
      : size;
  return Array.from({ length: Math.max(0, count) }, (_, index) =>
    Math.round(index * scaled),
  );
}


// Virtual window

export interface VirtualInput {
  count: number;
  estimate: number;
  sizes: ReadonlyMap<number, number>;
  scrollTop: number;
  viewport: number;
  overscan: number;
}

export interface VirtualRange {
  /** First rendered index. */
  start: number;
  /** One past the last rendered index. */
  end: number;
  /** Distance from the top of the list to the first rendered item. */
  offset: number;
  /** Height of the whole list. */
  total: number;
}


/** Rendered window of a list of `count` items whose size is measured where known and estimated elsewhere. */
export function getVirtualWindow(input: VirtualInput): VirtualRange {
  const { count, estimate, sizes, scrollTop, viewport } = input;
  const overscan = Math.max(0, Math.floor(input.overscan));
  if (count <= 0) return { start: 0, end: 0, offset: 0, total: 0 };
  const sizeOf = (index: number): number => sizes.get(index) ?? estimate;
  const top = Math.max(0, scrollTop);
  const bottom = top + Math.max(0, viewport);
  // Walk only as far as the bottom of the viewport; the rest of the list is
  // the estimate for every unmeasured item plus the measured differences.
  let walked = 0;
  let first = -1;
  let last = 0;
  let index = 0;
  for (; index < count; index++) {
    const size = sizeOf(index);
    if (first < 0 && walked + size > top) first = index;
    if (walked < bottom || index === 0) last = index;
    walked += size;
    if (first >= 0 && walked >= bottom) {
      index++;
      break;
    }
  }
  let total = walked + (count - index) * estimate;
  for (const [measured, size] of sizes)
    if (measured >= index && measured < count) total += size - estimate;
  if (first < 0) first = count - 1;
  const start = Math.max(0, first - overscan);
  const end = Math.min(count, Math.max(last, first) + 1 + overscan);
  let offset = 0;
  for (let i = 0; i < start; i++) offset += sizeOf(i);
  return { start, end, offset, total };
}


/** Offset of the item at `index` from the top of the list. */
export function getOffsetOf(
  index: number,
  estimate: number,
  sizes: ReadonlyMap<number, number>,
): number {
  let offset = 0;
  for (let i = 0; i < index; i++) offset += sizes.get(i) ?? estimate;
  return offset;
}


// Persistence

/** The part of `Storage` the group uses. */
export type CardStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;


export interface PersistedState {
  expanded: string[];
  selected: string[];
}


const PERSIST_VERSION = 1;


function getIds(value: unknown): string[] {
  return Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === 'string')
        .slice(0, 1000)
    : [];
}


/** Stored state of `key`; missing, unreadable or foreign data gives undefined. */
export function loadState(
  storage: CardStorage | undefined,
  key: string,
): PersistedState | undefined {
  if (!storage || !key) return undefined;
  try {
    const raw = storage.getItem(key);
    if (!raw) return undefined;
    const data: unknown = JSON.parse(raw);
    if (
      typeof data !== 'object' ||
      data === null ||
      (data as { v?: unknown }).v !== PERSIST_VERSION
    )
      return undefined;
    const record = data as Record<string, unknown>;
    return {
      expanded: getIds(record['expanded']),
      selected: getIds(record['selected']),
    };
  } catch {
    return undefined;
  }
}


/** Saves the state in storage and returns whether it worked. */
export function applyStateSave(
  storage: CardStorage | undefined,
  key: string,
  state: PersistedState,
): boolean {
  if (!storage || !key) return false;
  try {
    storage.setItem(key, JSON.stringify({ v: PERSIST_VERSION, ...state }));
    return true;
  } catch {
    return false;
  }
}


/** Removes the saved state and returns whether it worked. */
export function applyStateClear(
  storage: CardStorage | undefined,
  key: string,
): boolean {
  if (!storage || !key) return false;
  try {
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}


/** Browser storage when it is reachable (it throws in some privacy modes). */
export function getDefaultStorage(): CardStorage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}


// Transactions

/** Counts nested batches; the outermost `end` is the one that releases the layout. */
export class BatchGate {
  depth = 0;
  begin(): void {
    this.depth++;
  }
  /** True when this call closed the outermost batch; unmatched calls are ignored. */
  end(): boolean {
    if (this.depth === 0) return false;
    this.depth--;
    return this.depth === 0;
  }
}


// Properties the group sets on cards without owning them

/** Remembers which card properties the group set itself, so author values are never overwritten or removed. */
export class AutoProps {
  private readonly applied = new WeakMap<object, Map<string, unknown>>();

  set(card: object, prop: string, value: unknown, neutral: unknown): void {
    const record = card as Record<string, unknown>;
    let map = this.applied.get(card);
    if (!map) this.applied.set(card, (map = new Map<string, unknown>()));
    if (map.has(prop)) {
      if (record[prop] !== map.get(prop)) {
        map.delete(prop);
        return;
      }
    } else if (record[prop] !== neutral) return;
    if (record[prop] !== value) record[prop] = value;
    map.set(prop, value);
  }

  clear(card: object, prop: string, neutral: unknown): void {
    const map = this.applied.get(card);
    if (!map?.has(prop)) return;
    const record = card as Record<string, unknown>;
    if (record[prop] === map.get(prop)) record[prop] = neutral;
    map.delete(prop);
  }
}


/** The card being dragged between groups. */
export const dragging: { card?: HTMLElement; origin?: HTMLElement } = {};


/** A valid CSS length, or `fallback`. */
export function getCssLengthOr(value: unknown, fallback: string): string {
  return cssLength(value) ?? fallback;
}
