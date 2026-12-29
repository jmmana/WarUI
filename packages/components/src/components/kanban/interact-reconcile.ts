/** Puts the server's id in place of a temporary one, on the board and in the history. */
import { setOwned } from './data-access.js';
import { isChangedTemp, isTempId } from './data-temp.js';
import { focusCard } from './interact-focus.js';
import type { Change } from './interact-commit.js';
import { getSession } from './interact-session.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanCard } from './kanban-types.js';

/** Returns the focused card's id, if the focus is on a card. */
function getFocusedId(host: KanbanHost): string | undefined {
  const root = host.renderRoot as ShadowRoot;
  return (root.activeElement as HTMLElement | null)?.dataset['cardId'];
}

/** Renames a card in every recorded change, so undo and redo still find it. */
function setHistoryId(host: KanbanHost, from: string, to: string): void {
  const history = getSession(host)?.history as unknown as
    { entries: { command: { change: Change } }[] } | undefined;
  for (const { command } of history?.entries ?? [])
    for (const entry of command.change.cards ?? []) {
      if (entry.id !== from) continue;
      Object.assign(entry, { id: to });
      for (const side of [entry.before, entry.after])
        if (side) Object.assign(side, { item: { ...side.item, id: to } });
    }
}

/** Puts the saved card where the optimistic one is; later changes of it are kept. */
export function applySavedCard(
  host: KanbanHost,
  id: string,
  saved: KanbanCard,
): void {
  const isFocused = getFocusedId(host) === id;
  const isKept = isTempId(host, id) && isChangedTemp(host, id);
  if (saved.id !== id) {
    if (host.viewCards.some((card) => card.id === saved.id))
      console.warn(`WarKanban: the server reused the card id "${saved.id}"`);
    setHistoryId(host, id, saved.id);
  }
  host.viewCards = setOwned(
    host.viewCards
      .filter((card) => card.id === id || card.id !== saved.id)
      .map((card) => {
        if (card.id !== id) return card;
        return isKept ? { ...card, id: saved.id } : saved;
      }),
  );
  if (isFocused && saved.id !== id) void focusCard(host, saved.id);
}
