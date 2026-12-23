import { toText } from './text.js';
import { readPath } from './editing-validation.js';

// ------------------------------------------------------------ drag and drop

export interface WarDataListRect {
  top: number;
  bottom: number;
  left?: number;
  right?: number;
}


export interface WarDataListDropTarget {
  /** Slot in the visible list, 0..length. */
  index: number;
  position: 'before' | 'after';
  overIndex: number;
}


/** Slot under a vertical pointer position; null when the list is empty. */
export function dropSlot(
  pointerY: number,
  rects: readonly WarDataListRect[],
): WarDataListDropTarget | null {
  if (!rects.length) return null;
  for (let i = 0; i < rects.length; i++) {
    const rect = rects[i]!;
    if (pointerY < rect.top)
      return { index: i, position: 'before', overIndex: i };
    if (pointerY <= rect.bottom) {
      const before = pointerY < (rect.top + rect.bottom) / 2;
      return {
        index: before ? i : i + 1,
        position: before ? 'before' : 'after',
        overIndex: i,
      };
    }
  }
  return {
    index: rects.length,
    position: 'after',
    overIndex: rects.length - 1,
  };
}


/** Index the dragged item ends at after removal and reinsertion into `slot`. */
export function destinationIndex(from: number, slot: number): number {
  return slot > from ? slot - 1 : slot;
}


export interface WarDataListDropRules<T> {
  canDrop?: (context: {
    items: T[];
    target: number;
    sourceGroup?: string;
  }) => boolean | string;
  maxItems?: number;
  acceptGroups?: string[];
  currentCount: number;
}


export type WarDataListDropVerdict =
  | { allowed: true }
  | { allowed: false; reason: 'group' | 'max' | 'rule'; message?: string };


export function evaluateDrop<T>(
  items: T[],
  target: number,
  rules: WarDataListDropRules<T>,
  sourceGroup?: string,
  internal = false,
): WarDataListDropVerdict {
  if (
    rules.acceptGroups &&
    sourceGroup !== undefined &&
    !rules.acceptGroups.includes(sourceGroup)
  )
    return { allowed: false, reason: 'group' };
  if (
    !internal &&
    rules.maxItems !== undefined &&
    rules.currentCount + items.length > rules.maxItems
  )
    return { allowed: false, reason: 'max' };
  if (rules.canDrop) {
    const verdict = rules.canDrop({ items, target, sourceGroup });
    if (verdict === false) return { allowed: false, reason: 'rule' };
    if (typeof verdict === 'string')
      return { allowed: false, reason: 'rule', message: verdict };
  }
  return { allowed: true };
}


/** Scroll velocity near an edge of the container: negative up, positive down. */
export function autoScrollDelta(
  pointerY: number,
  rect: { top: number; bottom: number },
  edge = 48,
  maxSpeed = 20,
): number {
  if (pointerY < rect.top + edge) {
    const ratio = Math.min(1, (rect.top + edge - pointerY) / edge);
    return -Math.round(maxSpeed * ratio);
  }
  if (pointerY > rect.bottom - edge) {
    const ratio = Math.min(1, (pointerY - (rect.bottom - edge)) / edge);
    return Math.round(maxSpeed * ratio);
  }
  return 0;
}


/** Moves keys between two lists, honouring a transform and maxItems; the source is left untouched when rejected. */
export function transferItems<T>(
  source: readonly T[],
  target: readonly T[],
  keys: readonly (string | number)[],
  getKey: (item: T, index: number) => string | number,
  options: {
    at?: number;
    transform?: (item: T) => T;
    maxItems?: number;
    copy?: boolean;
  } = {},
): { source: T[]; target: T[]; moved: T[]; rejected: T[] } {
  const wanted = new Set(keys);
  const picked = source.filter((item, i) => wanted.has(getKey(item, i)));
  const room =
    options.maxItems === undefined
      ? picked.length
      : Math.max(0, options.maxItems - target.length);
  const accepted = picked.slice(0, room);
  const rejected = picked.slice(room);
  const accept = new Set(accepted);
  const moved = accepted.map((item) =>
    options.transform ? options.transform(item) : item,
  );
  const nextTarget = [...target];
  nextTarget.splice(options.at ?? nextTarget.length, 0, ...moved);
  return {
    source: options.copy
      ? [...source]
      : source.filter((item) => !accept.has(item)),
    target: nextTarget,
    moved,
    rejected,
  };
}


export function parseExternalDrop<T>(
  data: { types: readonly string[]; getData(type: string): string },
  parser?: (data: {
    types: readonly string[];
    getData(type: string): string;
  }) => T[] | null | undefined,
): T[] {
  try {
    if (parser) return parser(data) ?? [];
    if (data.types.includes('application/json')) {
      const parsed: unknown = JSON.parse(data.getData('application/json'));
      return (Array.isArray(parsed) ? parsed : [parsed]) as T[];
    }
    if (data.types.includes('text/plain'))
      return data
        .getData('text/plain')
        .split(/\r?\n/)
        .filter(Boolean)
        .map((text) => ({ name: text }) as unknown as T);
  } catch {
    /* malformed payloads are ignored */
  }
  return [];
}


export function exportItems(
  items: readonly unknown[],
  format: 'json' | 'text' | 'csv',
  textField = 'name',
): string {
  if (format === 'json') return JSON.stringify(items);
  if (format === 'text')
    return items.map((item) => toText(readPath(item, textField))).join('\n');
  const names = [...new Set(items.flatMap((item) => Object.keys(item ?? {})))];
  const cell = (value: unknown) => `"${toText(value).replace(/"/g, '""')}"`;
  return [
    names.join(','),
    ...items.map((item) => names.map((n) => cell(readPath(item, n))).join(',')),
  ].join('\n');
}
