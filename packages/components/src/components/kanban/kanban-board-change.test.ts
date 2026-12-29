import { expect, it } from 'vitest';
import {
  applyBoardChange,
  getChangeType,
  invertBoardChange,
  type KanbanBoardChange,
} from './board-change.js';
import { createChangeEntries } from './interact-changes.js';

const cards = [
  { id: 'a', title: 'A', columnId: 'todo' },
  { id: 'b', title: 'B', columnId: 'todo' },
  { id: 'c', title: 'C', columnId: 'done' },
];
const columns = [
  { id: 'todo', title: 'To do' },
  { id: 'done', title: 'Done' },
];

/** Freezes a value and all it holds. */
const freeze = <T>(value: T): T => {
  if (value && typeof value === 'object') Object.values(value).forEach(freeze);
  return Object.freeze(value);
};

const cases: [string, typeof cards, string[]][] = [
  ['move', [cards[1]!, { ...cards[0]!, columnId: 'done' }, cards[2]!], ['a']],
  ['create', [...cards, { id: 'd', title: 'D', columnId: 'done' }], ['d']],
  ['update', [cards[0]!, { ...cards[1]!, title: 'B2' }, cards[2]!], ['b']],
  ['delete', [cards[0]!, cards[2]!], ['b']],
  ['batch', [cards[0]!, { ...cards[1]!, title: 'B2' }], ['b', 'c']],
];

it.each(cases)(
  'KANB-A15-F06 applies and undoes a %s on frozen input',
  (type, next, ids) => {
    const state = freeze({ cards, columns });
    const entries = createChangeEntries(cards, next, ids);
    const change = JSON.parse(
      JSON.stringify({
        type: getChangeType({ cards: entries }),
        cards: entries,
      }),
    ) as KanbanBoardChange;
    expect(change.type).toBe(type);
    const after = applyBoardChange(state, freeze(change));
    expect(after.cards).toEqual(next);
    expect(after.columns).toBe(state.columns);
    expect(applyBoardChange(after, invertBoardChange(change)).cards).toEqual(
      cards,
    );
  },
);

it('KANB-A15-F06 names a column move and keeps untouched cards as they were', () => {
  const entries = createChangeEntries(
    columns,
    [columns[1]!, columns[0]!],
    ['done'],
  );
  expect(getChangeType({ columns: entries })).toBe('reorderColumn');
  const after = applyBoardChange(
    { cards, columns },
    { type: 'reorderColumn', columns: entries },
  );
  expect(after.cards).toBe(cards);
  expect(after.columns).toEqual([columns[1], columns[0]]);
});
