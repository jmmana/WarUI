import { cssLength } from './card-layout.js';

/** Selection modes of a card group. */
export const SELECTION_MODES = ['none', 'single', 'multiple'] as const;
export const ORIENTATIONS = ['both', 'horizontal', 'vertical'] as const;
export const FILTER_MODES = ['hide', 'dim'] as const;
export const STAGGER_MODES = ['none', 'enter', 'exit', 'both'] as const;

/** Largest delay of the last card of a staggered sequence, so cards stay interactive quickly. */
export const MAX_STAGGER_SPAN = 400;

const GAPS: Readonly<Record<string, string>> = {
  none: '0',
  xs: 'var(--war-space-xs)',
  sm: 'var(--war-space-sm)',
  md: 'var(--war-space-md)',
  lg: 'var(--war-space-lg)',
  xl: 'var(--war-space-xl)',
};

/** CSS value of a `gap` token (`none` to `xl`) or length; anything else falls back to `md`. */
export function gapOf(value: unknown): string {
  const text = typeof value === 'string' ? value.trim() : '';
  return GAPS[text] ?? cssLength(value) ?? GAPS['md']!;
}

/** Unique ids of a space or comma separated list. */
export function splitIds(value: unknown): string[] {
  if (typeof value !== 'string') return [];
  return [...new Set(value.split(/[\s,]+/).filter(Boolean))];
}

/** Minimal shape of the card members the group reads and writes. */
export interface GroupCard extends HTMLElement {
  heading: string;
  subtitle: string;
  meta: string;
  body: string;
  footer: string;
  label: string;
  expanded: boolean;
  collapsible: boolean;
  controlled: boolean;
  selected: boolean;
  selectable: boolean;
  disabled: boolean;
  visible: boolean;
  name: string;
  rovingTabindex: boolean;
  orientation: string;
  updateComplete?: Promise<unknown>;
}

export function isCard(node: unknown): node is GroupCard {
  return node instanceof HTMLElement && node.localName === 'war-card';
}

// Content binding

const CONTENT_KEYS = [
  'heading',
  'subtitle',
  'meta',
  'body',
  'footer',
  'label',
  'icon',
  'avatar',
  'mediaSrc',
  'mediaAlt',
] as const;

/** Sets the known content properties whose value changed; returns their names. Unknown keys are ignored. */
export function applyContent(
  target: Record<string, unknown>,
  data: Readonly<Record<string, unknown>>,
): string[] {
  const changed: string[] = [];
  for (const key of CONTENT_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(data, key)) continue;
    const raw = data[key];
    if (raw !== undefined && typeof raw !== 'string' && typeof raw !== 'number')
      continue;
    const next = raw === undefined ? '' : String(raw);
    if (target[key] === next) continue;
    target[key] = next;
    changed.push(key);
  }
  return changed;
}

/** Text announced when a live card changes: subtitle and body, or the heading. */
export function contentSummary(card: {
  heading: string;
  subtitle: string;
  body: string;
}): string {
  const text = [card.subtitle, card.body].filter(Boolean).join('. ');
  return text || card.heading;
}

// Filtering

const TEXT_KEYS = ['heading', 'subtitle', 'meta', 'body', 'footer'] as const;

/** Lower-cased searchable text of a card: its text properties and light DOM text. */
export function cardText(card: HTMLElement): string {
  const record = card as unknown as Record<string, unknown>;
  const parts = TEXT_KEYS.map((key) => record[key]).filter(
    (value): value is string => typeof value === 'string' && value !== '',
  );
  parts.push(card.textContent ?? '');
  return parts.join(' ').toLowerCase();
}

function kebab(text: string): string {
  return text.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

/** Value of a sortable or filterable field: a text property, `text`, or a `data-*` attribute. */
export function fieldOf(card: HTMLElement, key: string): string {
  if (key === 'text') return cardText(card);
  if ((TEXT_KEYS as readonly string[]).includes(key)) {
    const value = (card as unknown as Record<string, unknown>)[key];
    return typeof value === 'string' ? value : '';
  }
  return (
    card.getAttribute(`data-${key}`) ??
    card.getAttribute(`data-${kebab(key)}`) ??
    ''
  );
}

/**
 * Filter expression: words that must all appear in the card text, and
 * `key:value` terms (several values separated by commas) matched against a
 * field. No code is evaluated.
 */
export function matchesFilter(card: HTMLElement, expression: string): boolean {
  const terms = expression.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const text = cardText(card);
  return terms.every((term) => {
    const split = /^([\w-]+)[:=](.+)$/.exec(term);
    if (!split) return text.includes(term);
    const field = fieldOf(card, split[1] ?? '').toLowerCase();
    return (split[2] ?? '').split(',').some((value) => value === field);
  });
}

// Sorting

const collator =
  typeof Intl !== 'undefined'
    ? new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
    : undefined;

/** Compares two field values: numerically when both are numbers, otherwise as natural text. */
export function compareValues(a: string, b: string): number {
  const x = a.trim() === '' ? NaN : Number(a);
  const y = b.trim() === '' ? NaN : Number(b);
  if (Number.isFinite(x) && Number.isFinite(y)) return x - y;
  return collator ? collator.compare(a, b) : a < b ? -1 : a > b ? 1 : 0;
}

/** Stable sort of `cards`; cards with an empty value always go last. */
export function sortCards<T extends HTMLElement>(
  cards: readonly T[],
  by: string | ((a: T, b: T) => number),
  direction: 'asc' | 'desc',
): T[] {
  const sign = direction === 'desc' ? -1 : 1;
  const compare =
    typeof by === 'function'
      ? (a: T, b: T): number => {
          try {
            const result = Number(by(a, b));
            return Number.isFinite(result) ? sign * result : 0;
          } catch {
            return 0;
          }
        }
      : (a: T, b: T): number => {
          const x = fieldOf(a, by);
          const y = fieldOf(b, by);
          if (x === '' || y === '') return x === y ? 0 : x === '' ? 1 : -1;
          return sign * compareValues(x, y);
        };
  return [...cards].sort(compare);
}

/** Moves `node` before `ref` without losing focus where the platform allows it. */
export function placeBefore(parent: Node, node: Node, ref: Node | null): void {
  const mover = parent as Node & {
    moveBefore?: (node: Node, ref: Node | null) => void;
  };
  if (typeof mover.moveBefore === 'function') {
    try {
      mover.moveBefore(node, ref);
      return;
    } catch {
      // Fall back to a plain move below.
    }
  }
  parent.insertBefore(node, ref);
}

/** Reorders `cards` (children of one parent) into `target` order, touching only what is needed. */
export function reorder(
  cards: readonly HTMLElement[],
  target: readonly HTMLElement[],
): void {
  const first = cards[0];
  const parent = first?.parentNode;
  if (!first || !parent) return;
  const rest = new Set(target);
  const next = (node: Element): Element | null => {
    let sibling = node.nextElementSibling;
    while (sibling && !rest.has(sibling as HTMLElement))
      sibling = sibling.nextElementSibling;
    return sibling;
  };
  let cursor: Element | null = first;
  for (const card of target) {
    rest.delete(card);
    if (card === cursor) cursor = cursor ? next(cursor) : null;
    else placeBefore(parent, card, cursor);
  }
}

// Staggered animation

/** Start delay of each card; the last one never starts later than `MAX_STAGGER_SPAN`. */
export function staggerDelays(count: number, step: number): number[] {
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
export function virtualWindow(input: VirtualInput): VirtualRange {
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
export function offsetOf(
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

function ids(value: unknown): string[] {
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
      expanded: ids(record['expanded']),
      selected: ids(record['selected']),
    };
  } catch {
    return undefined;
  }
}

/** Writes the state; false when storage is missing, full or blocked. */
export function saveState(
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

export function clearState(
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
export function defaultStorage(): CardStorage | undefined {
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
export function cssLengthOr(value: unknown, fallback: string): string {
  return cssLength(value) ?? fallback;
}
