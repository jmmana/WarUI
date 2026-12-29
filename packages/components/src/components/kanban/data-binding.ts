/**
 * Who owns the board's data. With `onItemsChange` and no `defaultItems` the app does
 * (controlled): the board proposes the next list and draws only what the app sets back.
 * Otherwise the board applies each change itself and only reports it.
 */
import {
  getChangeType,
  invertBoardChange,
  type KanbanBoardChange,
} from './board-change.js';
import { setOwned } from './data-access.js';
import { getRecordDetail } from './data-fields.js';
import { applyEntries } from './interact-changes.js';
import type { Change } from './interact-commit.js';
import type { KanbanHost } from './kanban-host.js';

type Part = 'cards' | 'columns';

const modes = new WeakMap<KanbanHost, Partial<Record<Part, boolean>>>();

/** Tells whether the app owns one list; the answer of the first change is kept. */
function isControlled(host: KanbanHost, part: Part): boolean {
  const [callback, initial] =
    part === 'cards'
      ? [host.onItemsChange, host.defaultItems]
      : [host.onColumnsChange, host.defaultColumns];
  const now = Boolean(callback) && initial === undefined && !host.dataAdapter;
  let mode = modes.get(host);
  if (!mode) modes.set(host, (mode = {}));
  const first = (mode[part] ??= now);
  const { development } = host.constructor as unknown as {
    development: boolean;
  };
  if (first !== now && development)
    console.warn(
      `WarKanban: the ${part} cannot switch between controlled and uncontrolled after mount`,
    );
  return first;
}

/** Writes one side of a change into the board, or offers it to the app that owns the data. */
export function applyBoardData(
  host: KanbanHost,
  change: Change,
  side: 'before' | 'after',
): void {
  const described: KanbanBoardChange = {
    type: getChangeType(change, host.columnKeyField),
    ...change,
  };
  const done = side === 'after' ? described : invertBoardChange(described);
  if (change.columns?.length) {
    const columns = applyEntries(host.columns, change.columns, side);
    if (!isControlled(host, 'columns')) host.columns = setOwned(columns);
    host.onColumnsChange?.(columns, done);
  }
  if (change.cards?.length) {
    const cards = applyEntries(host.viewCards, change.cards, side);
    if (!isControlled(host, 'cards')) host.viewCards = setOwned(cards);
    if (!host.onItemsChange) return;
    // With a `fieldMap` the app is told in the shape of its own records.
    const report = (
      host.fieldMap
        ? getRecordDetail(host, { cards, change: done })
        : { cards, change: done }
    ) as { cards: typeof cards; change: KanbanBoardChange };
    host.onItemsChange(report.cards, report.change);
  }
}
