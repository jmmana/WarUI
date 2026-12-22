/** The list internals that reordering uses, and the events that apply a move. */
import type { WarVirtualScroller } from './war-virtual-scroller.js';

export type Drag = NonNullable<WarVirtualScroller['drag']>;

/** The internals of the list that reordering reads and writes. */
export interface ReorderHost {
  reorderable: boolean;
  reorderButtons: boolean;
  grabKey: string;
  grabbed: { key: unknown; from: number; to: number } | null;
  drag: Drag | null;
  dragSelection: boolean;
  dragThreshold: number;
  dragGroup: string;
  orderPolicy: string;
  picked: Set<unknown>;
  focusKey: unknown;
  autoSpeed: number;
  autoFrame: number;
  suppressClick: boolean;
  readonly totalItems: number;
  readonly onDragKey: (event: KeyboardEvent) => void;
  readonly onPointerMove: (event: PointerEvent) => void;
  readonly onPointerUp: (event: PointerEvent) => void;
  keyOf(index: number): unknown;
  getIndexForKey(key: unknown): number;
  isSelected(key: unknown): boolean;
  itemAt(index: number): unknown;
  defaultText(index: number): string;
  setFocus(index: number): void;
  say(key: string, fallback: string, values: Record<string, number>): void;
  t(key: string, values?: Record<string, string | number>): string;
  send(name: string, detail: unknown, cancelable?: boolean): boolean;
  dropIndex(clientY: number, clientX?: number): number;
  autoScrollFor(clientY: number, clientX: number): number;
  autoScrollTick(ms: number): void;
  now(): number;
  frame(step: () => void): void;
  requestUpdate(): void;
}

/** The list seen as reordering needs it. */
export const getReorderHost = (host: WarVirtualScroller): ReorderHost =>
  host as unknown as ReorderHost;

/** Sends the reorder events that move `keys` to before the index `to`. */
export function emitReorder(
  t: ReorderHost,
  keys: unknown[],
  from: number,
  to: number,
  source: string,
): void {
  const indices = keys.map((k) => t.getIndexForKey(k)).filter((i) => i >= 0);
  const below = indices.filter((i) => i < to).length;
  const target = Math.max(0, to - below);
  if (
    indices.length === 1 &&
    (target === from || target === indices[0]) &&
    to === from
  )
    return;
  const detail = { keys, indices, from, to: target, source };
  if (!t.send('beforereorder', detail, true)) return;
  t.send('reorder', detail);
  t.focusKey = keys.includes(t.keyOf(from)) ? t.keyOf(from) : t.focusKey;
}
