import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import type { KanbanCard, KanbanVirtualization } from './kanban-types.js';
import type { BoardUi } from './board-state.js';

/** A column with more cards than this scrolls and mounts only what is near the view. */
export const VIRTUAL_THRESHOLD = 60;
const ESTIMATE = 80;
const VIEWPORT = 640;
const OVERSCAN = 400;

/** A card to mount, by its position, or the empty height in place of the others. */
export type CardRow = number | { readonly space: number };

export interface CardWindow {
  readonly start: number;
  readonly end: number;
  readonly rows: readonly CardRow[];
}

/** Lists the spacers and the positions to mount; a focused card out of view stays mounted. */
function createRows(
  axis: VirtualAxis,
  start: number,
  end: number,
  pinned: number,
  count: number,
  gap: number,
): CardRow[] {
  const mounted = Array.from({ length: end - start }, (_, at) => start + at);
  if (pinned >= 0 && (pinned < start || pinned >= end)) mounted.push(pinned);
  mounted.sort((a, b) => a - b);
  const rows: CardRow[] = [];
  let next = 0;
  for (const index of mounted) {
    if (index > next)
      rows.push({ space: axis.offset(index) - axis.offset(next) });
    rows.push(index);
    next = index + 1;
  }
  // The list has no gap after its last row.
  if (next < count)
    rows.push({ space: axis.totalSize - axis.offset(next) - gap });
  return rows;
}

/** Returns the cards of a long cell to mount for its scroll position, with the padding around them. */
export function getCardWindow(
  ui: BoardUi,
  cellKey: string,
  cards: readonly KanbanCard[],
  options: KanbanVirtualization['cards'],
  focusedId: string | undefined,
): CardWindow | undefined {
  if (cards.length <= VIRTUAL_THRESHOLD || options?.enabled === false)
    return undefined;
  const axis = new VirtualAxis({
    count: cards.length,
    estimate: (options?.estimatedCardHeight || ESTIMATE) + ui.gap,
    overscan: OVERSCAN,
  });
  cards.forEach((card, index) => {
    const height = ui.heights.get(card.id);
    if (height) axis.measure(index, height, 0, VIEWPORT);
  });
  const scroll = ui.scroll.get(cellKey) ?? 0;
  const viewport = ui.viewports.get(cellKey) || VIEWPORT;
  const { visible } = axis.visibleRange(scroll, viewport);
  const pinned = focusedId
    ? cards.findIndex((card) => card.id === focusedId)
    : -1;
  return {
    start: visible.start,
    end: visible.end,
    rows: createRows(
      axis,
      visible.start,
      visible.end,
      pinned,
      cards.length,
      ui.gap,
    ),
  };
}

/** Returns the scroll position that brings the card at `index` into view. */
export function getCardOffset(
  ui: BoardUi,
  cards: readonly KanbanCard[],
  index: number,
): number {
  let offset = 0;
  for (let at = 0; at < index; at += 1)
    offset += ui.heights.get(cards[at]!.id) ?? ESTIMATE + ui.gap;
  return offset;
}
