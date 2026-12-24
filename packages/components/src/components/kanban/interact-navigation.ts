import { createBoardModel, getCardLane, getCellKey } from './board-model.js';
import type { BoardModel } from './board-model.js';
import {
  getCardElement,
  getColumnElement,
  focusCard,
} from './interact-focus.js';
import { focusColumnStop } from './interact-header.js';
import { getColumnId } from './interact-move.js';
import { getBoardUi } from './board-state.js';
import { setAnnouncement } from './interact-session.js';
import { getBoardText } from './kanban-text.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanCard } from './kanban-types.js';

const NAVIGATION_KEYS = [
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
];

interface Place {
  readonly model: BoardModel;
  readonly column: number;
  readonly cell: readonly KanbanCard[];
  readonly laneId: string;
  readonly at: number;
}

const memories = new WeakMap<KanbanHost, Map<string, string>>();
const focused = new WeakMap<KanbanHost, string>();

/** Returns where a card sits among the cards that are shown. */
function getPlace(host: KanbanHost, cardId: string): Place {
  const card = host.viewCards.find((item) => item.id === cardId)!;
  const model = createBoardModel(host);
  const columnId = getColumnId(host, card);
  const laneId = getCardLane(host, card);
  const cell = model.cells.get(getCellKey(columnId, laneId)) ?? [];
  return {
    model,
    laneId,
    cell,
    column: model.columns.findIndex((column) => column.id === columnId),
    at: cell.findIndex((item) => item.id === cardId),
  };
}

/** Returns the cards of a column that can take focus, in the lane given. */
function getCell(
  host: KanbanHost,
  model: BoardModel,
  column: number,
  laneId: string,
): readonly KanbanCard[] {
  const { id } = model.columns[column]!;
  if (host.collapsedColumnIds?.includes(id)) return [];
  return model.cells.get(getCellKey(id, laneId)) ?? [];
}

/** How many cards of the column of `cardId` are fully visible; at least one. */
function getPageSize(host: KanbanHost, cardId: string): number {
  const size = host.keyboard?.pageSize;
  if (typeof size === 'number' && size >= 1) return Math.floor(size);
  const list = getCardElement(host, cardId)?.parentElement;
  if (!list) return 1;
  const bounds = list.getBoundingClientRect();
  const limit = list.ownerDocument.defaultView!.innerHeight;
  const visible = Array.from(list.children).filter((card) => {
    const rect = card.getBoundingClientRect();
    return (
      rect.top >= Math.max(0, bounds.top) - 1 &&
      rect.bottom <= Math.min(limit, bounds.bottom) + 1
    );
  });
  return Math.max(1, visible.length);
}

/** Returns the card whose middle is closest to that of the source card. */
function getNearest(
  host: KanbanHost,
  sourceId: string,
  cards: readonly KanbanCard[],
): KanbanCard | undefined {
  const middle = (id: string): number | undefined => {
    const rect = getCardElement(host, id)?.getBoundingClientRect();
    return rect && rect.top + rect.height / 2;
  };
  const from = middle(sourceId) ?? 0;
  const distance = (card: KanbanCard): number =>
    Math.abs((middle(card.id) ?? Infinity) - from);
  return [...cards].sort((a, b) => distance(a) - distance(b))[0];
}

/** Returns the card to focus in another column, by the strategy chosen. */
function getSideCard(
  host: KanbanHost,
  place: Place,
  column: number,
  cardId: string,
): KanbanCard | undefined {
  const cards = getCell(host, place.model, column, place.laneId);
  const strategy = host.keyboard?.horizontalTargetStrategy;
  if (strategy === 'nearest-visual') return getNearest(host, cardId, cards);
  if (strategy === 'remembered') {
    const id = memories.get(host)?.get(place.model.columns[column]!.id);
    const known = cards.find((card) => card.id === id);
    if (known) return known;
  }
  return cards[Math.min(place.at, cards.length - 1)];
}

/** Moves focus to the next column in a direction, past empty ones unless asked not to. */
function handleSideStep(
  host: KanbanHost,
  place: Place,
  step: number,
  cardId: string,
): void {
  const keepsEmpty = host.keyboard?.skipEmptyColumns === false;
  for (
    let column = place.column + step;
    place.model.columns[column];
    column += step
  ) {
    const card = getSideCard(host, place, column, cardId);
    if (card) return void focusCard(host, card.id);
    if (keepsEmpty)
      return focusColumnStop(host, place.model.columns[column]!.id);
  }
}

/** Returns the first or the last card of the whole board. */
function getBoardEnd(
  host: KanbanHost,
  place: Place,
  isLast: boolean,
): KanbanCard | undefined {
  const indexes = place.model.columns.map((_, index) => index);
  if (isLast) indexes.reverse();
  for (const column of indexes) {
    const cards = getCell(host, place.model, column, place.laneId);
    if (cards.length) return isLast ? cards.at(-1) : cards[0];
  }
  return undefined;
}

/** Returns the card of the same column a key asks for. */
function getStackCard(
  host: KanbanHost,
  place: Place,
  key: string,
  cardId: string,
): KanbanCard | undefined {
  const { cell, at } = place;
  const wraps = host.keyboard?.verticalWrap;
  const last = cell.length - 1;
  if (key === 'ArrowUp')
    return cell[at - 1] ?? (wraps ? cell[last] : undefined);
  if (key === 'ArrowDown') return cell[at + 1] ?? (wraps ? cell[0] : undefined);
  if (key === 'Home') return cell[0];
  if (key === 'End') return cell[last];
  const step = getPageSize(host, cardId) * (key === 'PageUp' ? -1 : 1);
  return cell[Math.max(0, Math.min(last, at + step))];
}

/** Returns the nearest card of the same column in an open lane, saying which were passed. */
function getLaneCard(
  host: KanbanHost,
  place: Place,
  step: number,
  isJump: boolean,
): KanbanCard | undefined {
  const lanes = place.model.lanes;
  if (!lanes) return undefined;
  const { collapsedLanes } = getBoardUi(host);
  const passed: string[] = [];
  for (
    let at = lanes.findIndex((lane) => lane.id === place.laneId) + step;
    lanes[at];
    at += step
  ) {
    const lane = lanes[at]!;
    if (collapsedLanes.has(lane.id)) {
      passed.push(lane.title);
      continue;
    }
    const cards = getCell(host, place.model, place.column, lane.id);
    if (!cards.length) continue;
    if (passed.length)
      setAnnouncement(
        host,
        getBoardText(host)('kanbanLaneSkipped', { lane: passed.join(', ') }),
      );
    if (isJump) return cards[Math.min(place.at, cards.length - 1)];
    return step > 0 ? cards[0] : cards.at(-1);
  }
  return undefined;
}

/** Moves focus for a navigation key; false when the key is not one. */
export function handleNavigationKey(
  host: KanbanHost,
  cardId: string,
  key: string,
  step: number,
  isModified: boolean,
): boolean {
  if (host.keyboard?.navigation === false) return false;
  const isEnd = key === 'Home' || key === 'End';
  const isLaneJump = isModified && (key === 'ArrowUp' || key === 'ArrowDown');
  if (isModified && !isEnd && !isLaneJump) return false;
  if (!step && !NAVIGATION_KEYS.includes(key)) return false;
  const place = getPlace(host, cardId);
  if (step) handleSideStep(host, place, step, cardId);
  else {
    const down = key === 'ArrowDown' ? 1 : key === 'ArrowUp' ? -1 : 0;
    const next =
      isEnd && isModified
        ? getBoardEnd(host, place, key === 'End')
        : isLaneJump
          ? getLaneCard(host, place, down, true)
          : ((down && !place.cell[place.at + down]
              ? getLaneCard(host, place, down, false)
              : undefined) ?? getStackCard(host, place, key, cardId));
    if (next) void focusCard(host, next.id);
    else if (down < 0 && host.keyboard?.headerFocusable)
      getColumnElement(host, place.model.columns[place.column]!.id)?.focus();
  }
  return true;
}

/** Remembers the focused card of its column and tells the app when it changes. */
export function handleCardFocus(host: KanbanHost, cardId: string): void {
  const previousCardId = focused.get(host);
  const card = host.viewCards.find((item) => item.id === cardId);
  if (!card || previousCardId === cardId) return;
  focused.set(host, cardId);
  const columnId = getColumnId(host, card);
  let memory = memories.get(host);
  if (!memory) memories.set(host, (memory = new Map<string, string>()));
  memory.set(columnId, cardId);
  host.emit('focus-change', { cardId, columnId, previousCardId });
}
