/**
 * Columns bound from the app's own records (`columnFieldMap`) or derived from the
 * values the cards hold (`deriveColumns`). Reached only through the board feature.
 */
import { getDataText } from './data-text.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { setOwned } from './data-access.js';
import { getPathValue } from './data-paths.js';
import type { KanbanHost } from './kanban-host.js';
import { getBoardText } from './kanban-text.js';
import type { KanbanColumn } from './kanban-types.js';

export const UNASSIGNED = 'unassigned';
const LIMIT = 200;
const MADE = Symbol('derived');
const MAPPED = Symbol('mapped');

type Column = KanbanColumn & { [MADE]?: boolean; [MAPPED]?: boolean };

interface State {
  signature: string;
  order: readonly string[] | undefined;
  live?: LiveRegionController;
  isCapped?: boolean;
}

const states = new WeakMap<KanbanHost, State>();

/** Returns a value as it is compared: status text differs by case and spaces. */
const getFolded = (value: string): string => value.trim().toLowerCase();

/** Returns a text or a number as text; anything else as none. */
const getText = (value: unknown): string =>
  typeof value === 'string' || typeof value === 'number' ? String(value) : '';

/** Returns the column of each value the board knows, for one list of columns. */
const lookups = new WeakMap<
  readonly KanbanColumn[],
  Map<string, string>
>();

function getLookup(columns: readonly KanbanColumn[]): Map<string, string> {
  let lookup = lookups.get(columns);
  if (!lookup) {
    lookups.set(columns, (lookup = new Map<string, string>()));
    const visit = (list: readonly KanbanColumn[]): void => {
      for (const column of list) {
        lookup!.set(getFolded(column.id), column.id);
        lookup!.set(column.id, column.id);
        visit(column.children ?? []);
      }
    };
    visit(columns);
  }
  return lookup;
}

/** Returns the column a card with this value is drawn in. */
export function getPlacedColumnId(host: KanbanHost, value: string): string {
  if (!host.deriveColumns && !host.unassignedColumn) return value;
  const lookup = getLookup(host.columns);
  const found =
    lookup.get(value) ??
    (host.deriveColumns ? lookup.get(getFolded(value)) : undefined);
  return found ?? (host.unassignedColumn ? UNASSIGNED : value);
}

/** Gives records of any shape the `id` and `title` of a column. */
function getMappedColumns(host: KanbanHost): readonly Column[] {
  const map = host.columnFieldMap;
  if (!map) return host.columns;
  return host.columns.map((column: Column) =>
    column[MAPPED] || column[MADE]
      ? column
      : {
          ...column,
          id: String(getPathValue(column, map.id ?? 'id')),
          title: getText(getPathValue(column, map.title ?? 'title')),
          [MAPPED]: true,
        },
  );
}

/** Returns the distinct values of the cards that no listed column has. */
function getFoundIds(
  host: KanbanHost,
  listed: readonly Column[],
  derived: readonly Column[],
): string[] {
  const known = new Set(listed.map((column) => getFolded(column.id)));
  const found = new Map<string, string>();
  const add = (value: string): void => {
    const folded = getFolded(value);
    if (folded && !known.has(folded) && !found.has(folded))
      found.set(folded, value.trim());
  };
  if (host.keepEmptyDerivedColumns)
    derived.forEach((column) => add(column.id));
  for (const card of host.viewCards)
    add(getText(card[host.columnKeyField]));
  // Sorted by value, so the order does not depend on where each card is.
  return [...found.keys()].sort().map((folded) => found.get(folded)!);
}

/** Returns the columns derived from the cards, keeping the ones already there. */
function getDerivedColumns(
  host: KanbanHost,
  columns: readonly Column[],
  state: State,
): readonly Column[] {
  const listed = columns.filter(
    (column) => !column[MADE] && column.id !== UNASSIGNED,
  );
  const derived = columns.filter((column) => column[MADE]);
  let ids = getFoundIds(host, listed, derived);
  if (ids.length > LIMIT) {
    if (!state.isCapped)
      console.warn(`WarKanban: only ${LIMIT} columns are derived`);
    state.isCapped = true;
    ids = ids.slice(0, LIMIT);
  }
  const wanted = new Set(ids.map(getFolded));
  const kept = columns.filter(
    (column) =>
      column.id !== UNASSIGNED &&
      (!column[MADE] || wanted.has(getFolded(column.id))),
  );
  const present = new Set(kept.map((column) => getFolded(column.id)));
  return [
    ...kept,
    ...ids
      .filter((id) => !present.has(getFolded(id)))
      .map((id) => ({ id, title: id, [MADE]: true })),
  ];
}

/** Puts the listed ids first, in their order; the rest keep theirs after them. */
function getOrdered(
  columns: readonly Column[],
  order: readonly string[],
): Column[] {
  const places = new Map(order.map((id, at) => [getFolded(id), at]));
  const place = (column: Column): number =>
    places.get(getFolded(column.id)) ?? order.length;
  return [...columns].sort((a, b) => place(a) - place(b));
}

/** Adds the column of the cards that belong to none. */
function getWithUnassigned(
  host: KanbanHost,
  columns: readonly Column[],
): readonly Column[] {
  const option = host.unassignedColumn;
  if (!option || columns.some((column) => column.id === UNASSIGNED))
    return columns;
  const title =
    (option === true ? undefined : option.title) ??
    getBoardText(host)('kanbanUnassigned');
  return [...columns, { id: UNASSIGNED, title, [MADE]: false }];
}

/** Tells a screen reader which columns came and went. */
function handleAnnouncement(
  host: KanbanHost,
  state: State,
  before: readonly KanbanColumn[],
  after: readonly KanbanColumn[],
): void {
  const find = (
    list: readonly KanbanColumn[],
    other: readonly KanbanColumn[],
  ): KanbanColumn[] =>
    list.filter((column) => !other.some((item) => item.id === column.id));
  const messages = [
    ...find(after, before).map((column) =>
      getDataText(host, 'kanbanColumnShown', { column: column.title }),
    ),
    ...find(before, after).map((column) =>
      getDataText(host, 'kanbanColumnHidden', { column: column.title }),
    ),
  ];
  if (messages.length) state.live!.announce(messages.join(' '));
}

/** Rebuilds the columns of the board before it is drawn. */
export function handleBoundColumns(host: KanbanHost): void {
  if (!host.columnFieldMap && !host.deriveColumns && !host.unassignedColumn)
    return;
  let state = states.get(host);
  const isFirst = !state;
  if (!state) states.set(host, (state = { signature: '', order: undefined }));
  state.live ??= new LiveRegionController(host);
  let columns = getMappedColumns(host);
  if (host.deriveColumns) columns = getDerivedColumns(host, columns, state);
  columns = getWithUnassigned(host, columns);
  const signature = JSON.stringify(columns.map((column) => column.id).sort());
  const order = host.columnOrder;
  // Sorted again only when the set or the order changes, so a user's move stays.
  if (order && (signature !== state.signature || order !== state.order))
    columns = getOrdered(columns, order);
  const isNew = signature !== state.signature;
  state.signature = signature;
  state.order = order;
  const before = host.columns;
  const isSame =
    columns.length === before.length &&
    columns.every((column, at) => column === before[at]);
  if (isSame) return;
  host.columns = setOwned([...columns]);
  if (!isFirst && isNew && before.length)
    handleAnnouncement(host, state, before, columns);
}
