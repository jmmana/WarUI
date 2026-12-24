import { getBoardUi } from './board-state.js';
import { VIRTUAL_THRESHOLD } from './board-window.js';
import type { KanbanHost } from './kanban-host.js';

/** Stores a measured size; returns true when it differs from the last one. */
function setSize(
  sizes: Map<string, number>,
  key: string,
  size: number,
): boolean {
  if (!size || Math.abs((sizes.get(key) ?? 0) - size) < 0.5) return false;
  sizes.set(key, size);
  return true;
}

/** Stores the heights of long columns and their cards; returns true when one changed. */
export function setMeasures(host: KanbanHost): boolean {
  if (host.viewCards.length <= VIRTUAL_THRESHOLD) return false;
  const ui = getBoardUi(host);
  let isChanged = false;
  for (const card of host.renderRoot.querySelectorAll<HTMLElement>(
    '[data-virtual] > [data-card-id]',
  )) {
    const height = card.getBoundingClientRect().height || card.offsetHeight;
    const margin = getComputedStyle(card).marginBlockEnd;
    const gap = margin.endsWith('px') ? parseFloat(margin) : 0;
    // The last card has no margin, so it keeps the gap read from another one.
    if (gap > 0) ui.gap = gap;
    const size = height ? height + ui.gap : 0;
    if (setSize(ui.heights, card.dataset['cardId']!, size)) isChanged = true;
  }
  for (const cell of host.renderRoot.querySelectorAll<HTMLElement>(
    '[data-virtual]',
  ))
    if (setSize(ui.viewports, cell.dataset['cell']!, cell.clientHeight))
      isChanged = true;
  return isChanged;
}

/** Tells the app about each long column whose mounted cards changed. */
export function emitRangeChanges(
  host: KanbanHost,
  emitted: Map<string, string>,
): void {
  for (const [key, range] of getBoardUi(host).ranges) {
    const signature = `${range.startIndex}:${range.endIndex}`;
    if (emitted.get(key) === signature) continue;
    emitted.set(key, signature);
    host.emit('virtual-range-change', { ...range });
  }
}
