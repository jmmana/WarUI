import { getPlacedColumnId } from './data-columns.js';
import { foldText } from '@warlockcode/warui-core/listbox/filter-mode';
import type { KanbanHost } from './kanban-host.js';
import type {
  KanbanCard,
  KanbanColumn,
  KanbanSwimlane,
} from './kanban-types.js';
import { getCardAssignees, getStringField } from './board-fields.js';
import { getBoardUi } from './board-state.js';
import { resolveTags } from './board-tags.js';
import { getPinnedOrder } from './column-actions.js';
import {
  getColumnNodes,
  getLeafColumns,
  getUniqueColumns,
} from './board-groups.js';

export { getUniqueColumns };

/** The board as drawn: columns, lanes and the cards of every cell. */
export interface BoardModel {
  readonly columns: readonly KanbanColumn[];
  /** Undefined when the board has no swimlanes. */
  readonly lanes: readonly KanbanSwimlane[] | undefined;
  /** Cards that pass the search and filters, by `getCellKey`. */
  readonly cells: ReadonlyMap<string, readonly KanbanCard[]>;
  readonly totals: ReadonlyMap<string, number>;
  readonly shown: ReadonlyMap<string, number>;
  readonly isFiltered: boolean;
}

/** Returns the key of the cell of a column and an optional lane. */
export function getCellKey(columnId: string, laneId = ''): string {
  return JSON.stringify([columnId, laneId]);
}

/** Returns the lane of a card: its swimlane value, or '' when it has none. */
export function getCardLane(host: KanbanHost, card: KanbanCard): string {
  const field = host.swimlaneField;
  if (!field) return '';
  const value = getStringField(card, field) ?? '';
  const known = host.swimlanes?.some((lane) => lane.id === value);
  return !host.swimlanes || known ? value : '';
}

/** Returns a test telling whether a card passes the search, label and app filters. */
function createMatcher(
  host: KanbanHost,
): ((card: KanbanCard) => boolean) | undefined {
  const fold = (text: string): string =>
    foldText(text, { ignoreDiacritics: true });
  // The server has already answered a search and labels in `server` mode.
  const isServer = host.queryMode === 'server';
  const needle = isServer ? '' : fold((host.searchText ?? '').trim());
  const labels = isServer ? new Set<string>() : getBoardUi(host).labels;
  const filter = host.filter;
  if (!needle && !labels.size && !filter) return undefined;
  return (card) => {
    const tags = resolveTags(host, card).map((label) => label.text);
    if (labels.size && !tags.some((tag) => labels.has(tag))) return false;
    if (filter && !filter(card)) return false;
    const names = getCardAssignees(card).map((person) => person.name);
    return (
      !needle ||
      fold(
        [
          card.title,
          getStringField(card, 'description') ?? '',
          ...tags,
          ...names,
        ].join(' '),
      ).includes(needle)
    );
  };
}

/** Lists the lanes: the declared ones, else the values the cards hold, then the unassigned one. */
function resolveLanes(
  host: KanbanHost,
  unassigned: string,
): KanbanSwimlane[] | undefined {
  if (!host.swimlaneField) return undefined;
  const values = host.viewCards.map((card) => getCardLane(host, card));
  const lanes = [
    ...(host.swimlanes ??
      [...new Set(values.filter(Boolean))].map((id) => ({ id, title: id }))),
  ];
  if (values.includes('')) lanes.push({ id: '', title: unassigned });
  return lanes;
}

/** Warns, in development, about a card whose column does not exist. */
function handleOrphanCard(host: KanbanHost, card: KanbanCard): void {
  if ((host.constructor as unknown as { development: boolean }).development)
    console.warn('WarKanban: card has no matching column', card.id);
}

/** Rolls the counts up into the groups; returns the columns not inside a collapsed one. */
function setGroupTotals(
  host: KanbanHost,
  leaves: readonly KanbanColumn[],
  totals: Map<string, number>,
  shown: Map<string, number>,
): readonly KanbanColumn[] {
  const hidden = new Set<string>();
  const ids = new Set(leaves.map((column) => column.id));
  for (const { column, parents } of getColumnNodes(host)) {
    if (parents.some((id) => host.collapsedColumnIds?.includes(id)))
      hidden.add(column.id);
    if (!ids.has(column.id)) continue;
    for (const map of [totals, shown])
      for (const id of parents)
        map.set(id, (map.get(id) ?? 0) + (map.get(column.id) ?? 0));
  }
  return leaves.filter((column) => !hidden.has(column.id));
}

/** Groups the cards into column (and lane) cells and counts them. */
export function createBoardModel(
  host: KanbanHost,
  unassigned = '',
): BoardModel {
  const leaves = getPinnedOrder(host, getUniqueColumns(getLeafColumns(host)));
  const matches = createMatcher(host);
  const cells = new Map<string, KanbanCard[]>();
  const totals = new Map<string, number>(
    leaves.map((column) => [column.id, 0]),
  );
  const shown = new Map<string, number>(totals);
  for (const card of host.viewCards) {
    const columnId = getPlacedColumnId(
      host,
      getStringField(card, host.columnKeyField) ?? '',
    );
    const total = totals.get(columnId);
    if (total === undefined) {
      handleOrphanCard(host, card);
      continue;
    }
    totals.set(columnId, total + 1);
    if (matches && !matches(card)) continue;
    shown.set(columnId, shown.get(columnId)! + 1);
    const key = getCellKey(columnId, getCardLane(host, card));
    const cell = cells.get(key);
    if (cell) cell.push(card);
    else cells.set(key, [card]);
  }
  const lanes = resolveLanes(host, unassigned);
  const columns = setGroupTotals(host, leaves, totals, shown);
  return { columns, lanes, cells, totals, shown, isFiltered: Boolean(matches) };
}
