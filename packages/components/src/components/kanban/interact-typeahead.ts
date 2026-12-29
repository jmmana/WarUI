import type { KanbanHost } from './kanban-host.js';
import { focusCard } from './interact-focus.js';
import { getColumnId } from './interact-move.js';

const buffers = new WeakMap<KanbanHost, { text: string; at: number }>();

/** Returns the cards in the order of the board: column by column. */
function getOrder(host: KanbanHost): string[] {
  const ids = host.columns.map((column) => column.id);
  return [...host.viewCards]
    .sort(
      (a, b) =>
        ids.indexOf(getColumnId(host, a)) - ids.indexOf(getColumnId(host, b)),
    )
    .map((card) => card.id);
}

/** True when a key press types a character rather than asking for a command. */
function isTyped(event: KeyboardEvent): boolean {
  const { key, ctrlKey, metaKey, altKey } = event;
  return key.length === 1 && key !== ' ' && !ctrlKey && !metaKey && !altKey;
}

/** Jumps to the next card that matches what was typed; false when nothing matched. */
export function handleTypeahead(
  host: KanbanHost,
  event: KeyboardEvent,
  cardId: string,
): boolean {
  const options = host.keyboard?.typeahead;
  if (!options || host.keyboard?.navigation === false) return false;
  if (!isTyped(event)) return false;
  const settings = typeof options === 'object' ? options : {};
  const previous = buffers.get(host);
  const now = Date.now();
  const isSame = previous && now - previous.at <= (settings.timeout ?? 500);
  const text = (isSame ? previous.text : '') + event.key.toLowerCase();
  buffers.set(host, { text, at: now });
  const matches =
    settings.matcher ??
    ((card, query) => card.title.toLowerCase().startsWith(query));
  const order = getOrder(host);
  // A longer query may still match the card that has focus.
  const start = order.indexOf(cardId) + (text.length > 1 ? 0 : 1);
  const found = [...order.slice(start), ...order.slice(0, start)].find((id) =>
    matches(
      host.viewCards.find((card) => card.id === id)!,
      text,
    ),
  );
  if (found === undefined) return false;
  void focusCard(host, found);
  return true;
}
