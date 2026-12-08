import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { createClassRules } from './class-rules.js';

type Row = { id: number; change: number; halted: boolean };
const rows: Row[] = [
  { id: 1, change: -3, halted: false },
  { id: 2, change: 2, halted: true },
];
const make = () =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'change', field: 'change' },
      { id: 'halted', field: 'halted' },
    ],
    getRowId: (r) => r.id,
  });
const el = () => document.createElement('div');

it('toggles classes when the value changes and never accumulates', () => {
  const api = make();
  const cr = createClassRules(api, {
    columns: [
      {
        id: 'change',
        classRules: {
          'is-negative': ({ value }) => (value as number) < 0,
          'is-positive': ({ value }) => (value as number) > 0,
        },
      },
    ],
  });
  const cell = el();
  cell.classList.add('foreign');
  cr.applyCell(cell, rows[0] as Row, 'change');
  expect([...cell.classList]).toEqual(['foreign', 'is-negative']);
  for (let i = 0; i < 5; i++)
    cr.applyCell(
      cell,
      { id: 1, change: i % 2 ? 1 : -1, halted: false },
      'change',
    );
  expect(cell.classList.contains('is-negative')).toBe(true);
  expect(cell.classList.contains('is-positive')).toBe(false);
  expect(
    cell.className.split(' ').filter((c) => c === 'is-negative'),
  ).toHaveLength(1);
  cr.applyCell(cell, { id: 1, change: 0, halted: false }, 'change');
  expect([...cell.classList]).toEqual(['foreign']);
});

it('accepts string, array and function cellClass', () => {
  const api = make();
  const row = rows[0] as Row;
  const of = (cellClass: never) =>
    createClassRules(api, {
      columns: [{ id: 'change', cellClass }],
    }).getCellClasses(row, 'change');
  expect(of('a' as never)).toEqual(['a']);
  expect(of(['a', 'b'] as never)).toEqual(['a', 'b']);
  expect(
    of((({ value }: { value: number }) =>
      value < 0 ? ['n', 'm'] : 'p') as never),
  ).toEqual(['n', 'm']);
});

it('contains rule errors per rule and rejects class names with spaces', () => {
  const api = make();
  const onError = vi.fn();
  const cr = createClassRules(api, {
    onError,
    columns: [
      {
        id: 'change',
        classRules: {
          bad: () => {
            throw new Error('x');
          },
          good: () => true,
        },
      },
    ],
  });
  expect(cr.getCellClasses(rows[0] as Row, 'change')).toEqual(['good']);
  expect(onError).toHaveBeenCalledOnce();
  expect(() =>
    createClassRules(api, {
      columns: [{ id: 'change', classRules: { 'a b': () => true } }],
    }),
  ).toThrow(GridConfigError);
  expect(() =>
    createClassRules(api, { columns: [{ id: 'change', cellClass: 'a b' }] }),
  ).toThrow(GridConfigError);
  const fn = createClassRules(api, {
    onError,
    columns: [{ id: 'change', cellClass: () => 'a b' }],
  });
  expect(fn.getCellClasses(rows[0] as Row, 'change')).toEqual([]);
  expect(onError).toHaveBeenCalledTimes(2);
});

it('applies row rules and rules that read other columns, and refreshes', () => {
  const api = make();
  let on = true;
  const cr = createClassRules(api, {
    rowClassRules: {
      'row-halted': ({ value, getValue }) =>
        on && getValue('halted') === true && value === undefined,
    },
    columns: [
      {
        id: 'change',
        classRules: {
          'halted-cell': ({ getValue }) => getValue('halted') === true,
        },
      },
    ],
  });
  const row = el();
  const cell = el();
  cr.applyRow(row, rows[1] as Row);
  cr.applyCell(cell, rows[1] as Row, 'change');
  expect(row.classList.contains('row-halted')).toBe(true);
  expect(cell.classList.contains('halted-cell')).toBe(true);
  on = false;
  cr.refreshCells();
  expect(row.classList.contains('row-halted')).toBe(false);
  cr.release(cell);
  expect(cell.className).toBe('');
});

it('meets the budget with more than 50 rules', () => {
  // Wall-clock budgets are flaky on slow runners, so the guard is relative:
  // both sizes are timed in this run. 6x the rules costs about 6x when the
  // work is linear and about 36x when it turns quadratic.
  const run = (count: number) => {
    const api = make();
    const classRules: Record<string, () => boolean> = {};
    for (let i = 0; i < count; i++) classRules[`r${i}`] = () => i % 2 === 0;
    const cr = createClassRules(api, {
      columns: [{ id: 'change', classRules }],
    });
    const cell = el();
    let best = Infinity;
    // The fastest of three runs drops GC pauses and JIT warm-up.
    for (let attempt = 0; attempt < 3; attempt++) {
      const start = performance.now();
      for (let i = 0; i < 500; i++)
        cr.applyCell(cell, rows[i % 2] as Row, 'change');
      best = Math.min(best, performance.now() - start);
    }
    expect(cell.classList.length).toBe(count / 2);
    return best;
  };
  const baseline = run(10);
  expect(run(60)).toBeLessThan(Math.max(baseline, 1) * 20);
}, 30_000);
