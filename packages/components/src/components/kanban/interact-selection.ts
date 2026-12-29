import { apiHooks } from './api-hooks.js';
import type { KanbanHost } from './kanban-host.js';
import { createBoardModel } from './board-model.js';
import { getBoardText } from './kanban-text.js';
import { focusCard } from './interact-focus.js';
import { setAnnouncement, getSession } from './interact-session.js';

/** Stores the selection, tells the app and the screen reader. */
export function setSelection(host: KanbanHost, next: readonly string[]): void {
  const ids = apiHooks.get(host)?.select(next) ?? next;
  const current = host.selectedIds ?? [];
  if (current.length === ids.length && ids.every((id) => current.includes(id)))
    return;
  host.selectedIds = ids;
  host.emit('selection-change', { selectedIds: ids });
  setAnnouncement(
    host,
    getBoardText(host)('kanbanSelected', { count: ids.length }),
  );
}

/** Returns the shown card ids of the column of a card, lane by lane. */
export function getColumnCardIds(host: KanbanHost, cardId: string): string[] {
  const model = createBoardModel(host);
  for (const column of model.columns) {
    const ids = [...model.cells.values()]
      .filter((cards) => cards[0]?.[host.columnKeyField] === column.id)
      .flatMap((cards) => cards.map((card) => card.id));
    if (ids.includes(cardId)) return ids;
  }
  return [];
}

/** Adds or removes one card, or the range from the last one clicked. */
export function toggleSelection(
  host: KanbanHost,
  cardId: string,
  isRange = false,
): void {
  if (host.selectionMode !== 'multiple') return;
  const session = getSession(host);
  const selected = new Set(host.selectedIds ?? []);
  const ids = isRange ? getColumnCardIds(host, cardId) : [];
  const from = ids.indexOf(session.anchorId ?? '');
  if (from >= 0) {
    const to = ids.indexOf(cardId);
    for (const id of ids.slice(Math.min(from, to), Math.max(from, to) + 1))
      selected.add(id);
  } else {
    if (!selected.delete(cardId)) selected.add(cardId);
    session.anchorId = cardId;
  }
  setSelection(host, [...selected]);
}

/** Returns the cards an action on one card applies to: the whole selection when it is part of it. */
export function getActionIds(host: KanbanHost, cardId: string): string[] {
  const selected =
    host.selectionMode === 'multiple' ? (host.selectedIds ?? []) : [];
  return selected.includes(cardId) ? [...selected] : [cardId];
}

/** Moves focus one card up or down and selects from the first card to there. */
export function handleRangeKey(
  host: KanbanHost,
  cardId: string,
  step: number,
): void {
  if (host.selectionMode !== 'multiple') return;
  const ids = getColumnCardIds(host, cardId);
  const next = ids[ids.indexOf(cardId) + step];
  if (next === undefined) return;
  const session = getSession(host);
  const anchor = ids.indexOf(session.anchorId ?? '');
  const from = anchor < 0 ? ids.indexOf(cardId) : anchor;
  if (anchor < 0) session.anchorId = cardId;
  const to = ids.indexOf(next);
  setSelection(host, ids.slice(Math.min(from, to), Math.max(from, to) + 1));
  void focusCard(host, next);
}
