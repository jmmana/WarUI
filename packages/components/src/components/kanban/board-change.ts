/**
 * Pure helpers over the change descriptors the board reports, for reducers and undo stacks.
 * Its own entry (`components/kanban/board-change.js`); a board downloads none of it for itself.
 */
import { applyEntries, type Entry } from './interact-changes.js';
import type { KanbanCard, KanbanColumn } from './kanban-types.js';

export type KanbanChangeType =
  'move' | 'create' | 'update' | 'delete' | 'reorderColumn' | 'batch';

/** One change of the board, as plain data: each entry holds the item before and after. */
export interface KanbanBoardChange {
  readonly type: KanbanChangeType;
  readonly cards?: readonly Entry<KanbanCard>[];
  readonly columns?: readonly Entry<KanbanColumn>[];
}

/** What `applyBoardChange` reads and returns. */
export interface KanbanBoardState {
  readonly cards: readonly KanbanCard[];
  readonly columns: readonly KanbanColumn[];
}

/** Returns what one entry did, seen from its two sides. */
function getEntryType<T extends { id: string }>(
  { before, after }: Entry<T>,
  isColumn: boolean,
  columnKey: string,
): KanbanChangeType {
  if (!before) return 'create';
  if (!after) return 'delete';
  const isMoved =
    before.index !== after.index ||
    (!isColumn &&
      (before.item as never)[columnKey] !== (after.item as never)[columnKey]);
  if (!isMoved) return 'update';
  return isColumn ? 'reorderColumn' : 'move';
}

/** Returns the type of a change; `batch` when its entries did different things. */
export function getChangeType(
  change: Pick<KanbanBoardChange, 'cards' | 'columns'>,
  columnKey = 'columnId',
): KanbanChangeType {
  const types = new Set([
    ...(change.cards ?? []).map((entry) =>
      getEntryType(entry, false, columnKey),
    ),
    ...(change.columns ?? []).map((entry) =>
      getEntryType(entry, true, columnKey),
    ),
  ]);
  return types.size === 1 ? [...types][0]! : 'batch';
}

/** Returns the state after a change. Nothing given to it is modified; what the change leaves alone keeps its identity. */
export function applyBoardChange(
  state: KanbanBoardState,
  change: KanbanBoardChange,
): KanbanBoardState {
  return {
    cards: change.cards?.length
      ? applyEntries(state.cards, change.cards, 'after')
      : state.cards,
    columns: change.columns?.length
      ? applyEntries(state.columns, change.columns, 'after')
      : state.columns,
  };
}

/** Returns each entry with its two sides swapped. */
function getSwappedEntries<T>(entries: readonly Entry<T>[]): Entry<T>[] {
  return entries.map(({ id, before, after }) => ({
    id,
    before: after,
    after: before,
  }));
}

const inverseTypes: Partial<Record<KanbanChangeType, KanbanChangeType>> = {
  create: 'delete',
  delete: 'create',
};

/** Returns the change that undoes another one. */
export function getInvertedChange(
  change: KanbanBoardChange,
): KanbanBoardChange {
  return {
    type: inverseTypes[change.type] ?? change.type,
    ...(change.cards ? { cards: getSwappedEntries(change.cards) } : {}),
    ...(change.columns ? { columns: getSwappedEntries(change.columns) } : {}),
  };
}

/** The name the reducer recipes use. */
export const invertBoardChange = getInvertedChange;
