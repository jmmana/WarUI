import { setOwned } from './data-access.js';
import { getRecordValue, setRecordValue } from './data-accessors.js';
import { getPathValue } from './data-paths.js';
import {
  getRankBetween,
  getRankOrder,
  isRankBetween,
  type KanbanRank,
} from './data-rank.js';
import { isSortLocked } from './data-query.js';
import type { KanbanHost } from './kanban-host.js';
import { getBoardText } from './kanban-text.js';
import type { KanbanCard, KanbanFieldMap } from './kanban-types.js';

/** A card of the board keeps, under this key, the record it was made from. */
const RAW = Symbol('raw');

type Fields = Record<string | symbol, unknown>;
/** A property of the card as the board reads it, and of the record it comes from. */
type Pair = [view: string, record: string];

interface Memo {
  readonly cards: readonly KanbanCard[];
  readonly map: KanbanFieldMap;
  readonly view: readonly KanbanCard[];
}

/** Cards that already hold their number: loaded ones, and those placed before. */
const settled = new WeakSet<object>();
const memos = new WeakMap<KanbanHost, Memo>();
const warned = new WeakMap<KanbanHost, Set<string>>();

function getPairs(host: KanbanHost): Pair[] {
  const map = host.fieldMap!;
  const isRank = host.orderMode === 'rank';
  const pairs: Pair[] = [
    ['id', map.id ?? 'id'],
    ['title', map.title ?? 'title'],
    [host.columnKeyField, map.columnId ?? host.columnKeyField],
  ];
  if (map.order || isRank || host.getItemOrder)
    pairs.push(['order', map.order ?? 'rank']);
  if (map.description) pairs.push(['description', map.description]);
  if (map.tags) pairs.push([host.tagsField ?? 'labels', map.tags]);
  return pairs;
}

/** Returns a property of a record as the board reads it. */
function getValue(
  host: KanbanHost,
  record: Fields,
  [view, from]: Pair,
): unknown {
  const value = getRecordValue(host, record, view, from);
  if (view === 'id') return String(value);
  if (view === 'title') return value ?? getBoardText(host)('kanbanUntitled');
  return value;
}

/** Warns once, in development, for each mapped property a record lacks. */
function handleMissing(host: KanbanHost, record: Fields): void {
  const { development } = host.constructor as unknown as {
    development: boolean;
  };
  if (!development) return;
  let done = warned.get(host);
  if (!done) warned.set(host, (done = new Set()));
  const map = host.fieldMap as Record<string, string>;
  const id = String(record[host.fieldMap!.id ?? 'id']);
  for (const [field, property] of Object.entries(map)) {
    const key = `${field} ${property} ${id}`;
    if (getPathValue(record, property) !== undefined || done.has(key)) continue;
    done.add(key);
    console.warn(
      `WarKanban: fieldMap.${field} "${property}" is missing on record "${id}"`,
    );
  }
}

/** Makes the card the board works with out of one record. */
function createView(host: KanbanHost, record: Fields): KanbanCard {
  handleMissing(host, record);
  const view: Fields = { ...record, [RAW]: record };
  for (const pair of getPairs(host))
    view[pair[0]] = getValue(host, record, pair);
  settled.add(view);
  return view as unknown as KanbanCard;
}

/** Returns the record of a card: the one it came from, plus what changed. */
function parseRecord(host: KanbanHost, card: KanbanCard): KanbanCard {
  const view = card as unknown as Fields;
  const source = view[RAW] as Fields | undefined;
  const pairs = getPairs(host);
  if (!source) {
    let record: Fields = { ...view };
    for (const [key] of pairs) delete record[key];
    for (const [key, to] of pairs)
      if (view[key] !== undefined)
        record = setRecordValue(
          host,
          record as never,
          key,
          to,
          view[key],
        ) as Fields;
    return record as unknown as KanbanCard;
  }
  const changed = pairs.filter(
    (pair) => view[pair[0]] !== getValue(host, source, pair),
  );
  if (!changed.length) return source as unknown as KanbanCard;
  let record = source as Record<string, unknown>;
  for (const [key, to] of changed)
    record = setRecordValue(host, record, key, to, view[key]);
  view[RAW] = record;
  return record as unknown as KanbanCard;
}

/** Warns once, in development, about two cards of a column with one rank. */
function handleRankTies(host: KanbanHost, views: KanbanCard[]): void {
  const { development } = host.constructor as unknown as {
    development: boolean;
  };
  const done = warned.get(host) ?? new Set<string>();
  warned.set(host, done);
  const seen = new Set<string>();
  for (const card of views) {
    const key = JSON.stringify([card[host.columnKeyField], card['order']]);
    if (development && seen.has(key) && !done.has(key)) {
      done.add(key);
      console.warn(`WarKanban: two cards share the rank ${key}; sorted by id`);
    }
    seen.add(key);
  }
}

/** Cards in the order their ranks say; unchanged when any has none. */
function getSorted(host: KanbanHost, views: KanbanCard[]): KanbanCard[] {
  const isRank = host.orderMode === 'rank';
  const isRanked =
    !isSortLocked(host) &&
    (isRank || host.fieldMap!.order || host.getItemOrder) &&
    views.every(
      (card) =>
        typeof card['order'] === 'number' ||
        (isRank && typeof card['order'] === 'string'),
    );
  if (!isRanked) return views;
  // Equal ranks are told apart by id, so every reload draws the same order.
  if (isRank) handleRankTies(host, views);
  return [...views].sort(
    (a, b) =>
      getRankOrder(a['order'], b['order']) ||
      (isRank ? getRankOrder(a.id, b.id) : 0),
  );
}

/** Returns the cards the board draws for the records it holds. */
export function getViewCards(host: KanbanHost): readonly KanbanCard[] {
  const map = host.fieldMap!;
  const memo = memos.get(host);
  if (memo?.cards === host.cards && memo.map === map) return memo.view;
  const view = getSorted(
    host,
    host.cards.map((card) => createView(host, card as unknown as Fields)),
  );
  memos.set(host, { cards: host.cards, map, view });
  return view;
}

/** Turns records that just arrived (loaded or answered) into cards. */
export function getViews(
  host: KanbanHost,
  records: readonly unknown[],
): KanbanCard[] {
  if (!host.fieldMap) return records as KanbanCard[];
  return records.map((record) =>
    typeof record === 'object' && record
      ? createView(host, record as Fields)
      : (record as KanbanCard),
  );
}

/** Returns the rank of a neighbour, when it has a usable one. */
function getRank(card: KanbanCard | undefined): KanbanRank | undefined {
  const rank = card?.['order'];
  return typeof rank === 'number' || typeof rank === 'string'
    ? rank
    : undefined;
}

/** Gives each card that changed place a rank between its new neighbours. */
function handleOrder(host: KanbanHost, next: readonly KanbanCard[]): void {
  const isRank = host.orderMode === 'rank';
  if (!isRank && !host.fieldMap!.order && !host.getItemOrder) return;
  const known = new Set(getViewCards(host));
  const key = host.columnKeyField;
  next.forEach((card, at) => {
    // Undo and redo bring back cards as they were: only new ones get a rank.
    if (settled.has(card) || known.has(card)) return;
    settled.add(card);
    const column = next.filter((other) => other[key] === card[key]);
    const place = column.indexOf(card);
    const low = getRank(column[place - 1]);
    const high = getRank(
      next.slice(at + 1).find((o) => o[key] === card[key] && known.has(o)),
    );
    const rank = getRank(card);
    if (rank !== undefined && isRankBetween(rank, low, high)) return;
    if (low === undefined && high === undefined && rank !== undefined) return;
    const value = (host.rankGenerator ?? getRankBetween)(low, high);
    Object.assign(card, { order: value });
    if (isRank && !isRankBetween(value, low, high))
      host.onRankExhausted?.(
        String(card[key]),
        column.map((item, index) => ({ id: item.id, rank: index + 1 })),
      );
  });
}

/** Stores the cards of the board as records of the app's shape. */
export function setViewCards(
  host: KanbanHost,
  views: readonly KanbanCard[],
): void {
  handleOrder(host, views);
  const records = setOwned(views.map((card) => parseRecord(host, card)));
  // With setters the records decide what the cards look like.
  if (host.setItemColumnId || host.getItemColumnId) memos.delete(host);
  else memos.set(host, { cards: records, map: host.fieldMap!, view: views });
  host.cards = records;
}

/** Returns an event detail with records in place of the board's cards. */
export function getRecordDetail(host: KanbanHost, detail: object): object {
  const { card, previous, cards, change, restoredState } = detail as Fields;
  const parse = (item: unknown): KanbanCard =>
    parseRecord(host, item as KanbanCard);
  const parseSlot = (slot: { item: unknown } | null): object | null =>
    slot && { ...slot, item: parse(slot.item) };
  const out: Fields = { ...(detail as Fields) };
  if (Array.isArray(cards)) {
    handleOrder(host, cards as KanbanCard[]);
    out['cards'] = cards.map(parse);
  }
  if (card) out['card'] = parse(card);
  if (previous && cards === undefined && card)
    out['previous'] = parse(previous);
  if (change) {
    const { cards: entries } = change as {
      cards?: { before: never; after: never }[];
    };
    out['change'] = {
      ...change,
      cards: entries?.map((entry) => ({
        ...entry,
        before: parseSlot(entry.before),
        after: parseSlot(entry.after),
      })),
    };
  }
  if (restoredState)
    out['restoredState'] = {
      ...restoredState,
      cards: (restoredState as { cards: unknown[] }).cards.map(parse),
    };
  return out;
}
