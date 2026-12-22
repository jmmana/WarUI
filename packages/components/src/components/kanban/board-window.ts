import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import type { KanbanCard } from './kanban-types.js';
import type { BoardUi } from './board-state.js';

/** A column with more cards than this scrolls and mounts only what is near the view. */
export const VIRTUAL_THRESHOLD = 60;
const ESTIMATE = 88;
const VIEWPORT = 640;
const OVERSCAN = 400;

export interface CardWindow {
  readonly start: number;
  readonly end: number;
  readonly before: number;
  readonly after: number;
}

/** Returns the cards of a long cell to mount for its scroll position, with the padding around them. */
export function getCardWindow(
  ui: BoardUi,
  cellKey: string,
  cards: readonly KanbanCard[],
): CardWindow | undefined {
  if (cards.length <= VIRTUAL_THRESHOLD) return undefined;
  const axis = new VirtualAxis({
    count: cards.length,
    estimate: ESTIMATE,
    overscan: OVERSCAN,
  });
  cards.forEach((card, index) => {
    const height = ui.heights.get(card.id);
    if (height) axis.measure(index, height, 0, VIEWPORT);
  });
  const scroll = ui.scroll.get(cellKey) ?? 0;
  const { visible } = axis.visibleRange(scroll, VIEWPORT);
  return {
    start: visible.start,
    end: visible.end,
    before: axis.offset(visible.start),
    after: axis.totalSize - axis.offset(visible.end),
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
    offset += ui.heights.get(cards[at]!.id) ?? ESTIMATE;
  return offset;
}
