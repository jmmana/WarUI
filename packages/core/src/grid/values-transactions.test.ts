import { describe, expect, it, vi } from 'vitest';
import { createComputedColumns } from './computed-columns.js';
import { createGrid } from './create-grid.js';
import { createRowDelta, deepEqual } from './row-delta.js';
import { createRowNodeUpdates } from './row-node-update.js';
import { createRowTransactions } from './row-transactions.js';
import { createValueSetters } from './value-setters.js';

interface P {
  id: string;
  firstName: string;
  lastName: string;
  salary: number;
  qty: number;
  price: number;
  address: { city: string };
}
const mk = (n = 3): P[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `p${i + 1}`,
    firstName: 'A' + i,
    lastName: 'B' + i,
    salary: 100,
    qty: 2,
    price: 5,
    address: { city: 'X' },
  }));
const grid = (rows: P[] = mk()) =>
  createGrid<P>({
    batching: 'sync',
    development: false,
    rows,
    columns: [
      { id: 'fullName', field: 'firstName' },
      { id: 'salary', field: 'salary' },
      { id: 'qty', field: 'qty' },
      { id: 'price', field: 'price' },
      { id: 'city', field: 'address.city' },
    ],
    getRowId: (r) => r.id,
  });

describe('GRID-A03-F13 value setters and parsers', () => {
  const setup = (reject = false) => {
    const api = grid();
    const events: unknown[] = [];
    const order: string[] = [];
    const rejected = vi.fn();
    const setters = createValueSetters(api, {
      columns: [
        {
          id: 'fullName',
          valueParser: ({ newValue }) => {
            order.push('parser');
            return String(newValue).trim();
          },
          valueSetter: ({ newValue, data }) => {
            order.push('setter');
            if (reject) return false;
            const [f, ...l] = String(newValue).split(' ');
            data.firstName = f as string;
            data.lastName = l.join(' ');
            return true;
          },
        },
        {
          id: 'salary',
          field: 'salary',
          valueParser: ({ newValue }) =>
            typeof newValue === 'string'
              ? Number(newValue.replace(/,/g, ''))
              : newValue,
        },
        { id: 'city', field: 'address.city' },
      ],
      onCellValueChanged: (e) => events.push(e),
      onRejected: rejected,
      onWarning: () => undefined,
    });
    return { api, setters, events, order, rejected };
  };
  it('runs parser before setter and splits the name', () => {
    const { api, setters, order, events } = setup();
    const r = setters.setDataValue('p1', 'fullName', ' Ada Lovelace ', 'edit');
    expect(order).toEqual(['parser', 'setter']);
    expect(r.status).toBe('changed');
    expect(api.getRowNode('p1')?.data).toMatchObject({
      firstName: 'Ada',
      lastName: 'Lovelace',
    });
    expect(events).toEqual([
      expect.objectContaining({
        rowId: 'p1',
        colId: 'fullName',
        oldValue: 'A0',
        source: 'edit',
      }),
    ]);
  });
  it('setter false rejects: no change, no event, announced', () => {
    const { api, setters, events, rejected } = setup(true);
    const before = api.getState().rows;
    const r = setters.setDataValue('p1', 'fullName', 'X Y');
    expect(r).toMatchObject({ status: 'rejected', reason: 'setter-rejected' });
    expect(api.getState().rows).toBe(before);
    expect(events).toHaveLength(0);
    expect(rejected).toHaveBeenCalledWith(
      expect.objectContaining({ reason: 'setter-rejected' }),
    );
  });
  it('numeric parser and NaN rejection; default nested setter; unchanged', () => {
    const { api, setters, events } = setup();
    setters.setDataValue('p2', 'salary', '1,200');
    expect(api.getRowNode('p2')?.data.salary).toBe(1200);
    expect(setters.setDataValue('p2', 'salary', 'abc')).toMatchObject({
      reason: 'invalid-value',
    });
    expect(api.getRowNode('p2')?.data.salary).toBe(1200);
    setters.setDataValue('p2', 'city', 'Lima');
    expect(api.getRowNode('p2')?.data.address.city).toBe('Lima');
    expect(setters.setDataValue('p2', 'city', 'Lima').status).toBe('unchanged');
    expect(events).toHaveLength(2);
  });
  it('frozen data does not break the default setter; setter errors warn', () => {
    const rows = mk().map((r) =>
      Object.freeze({ ...r, address: Object.freeze({ city: 'F' }) }),
    );
    const api = grid(rows);
    const warn = vi.fn();
    const s = createValueSetters(api, {
      columns: [
        { id: 'city', field: 'address.city' },
        {
          id: 'salary',
          valueSetter: () => {
            throw new Error('boom');
          },
        },
      ],
      onWarning: warn,
    });
    expect(s.setDataValue('p1', 'city', 'Z').status).toBe('changed');
    expect(s.setDataValue('p1', 'salary', 1)).toMatchObject({
      reason: 'setter-error',
    });
    expect(warn).toHaveBeenCalled();
    expect(s.setDataValue('nope', 'city', 'Z').reason).toBe('unknown-row');
    expect(s.setDataValue('p1', 'zzz', 'Z').reason).toBe('unknown-column');
  });
  it('rejects unsafe paths', () => {
    const api = grid();
    const s = createValueSetters(api, {
      columns: [{ id: 'city', field: '__proto__.x' }],
      onWarning: () => undefined,
    });
    expect(s.setDataValue('p1', 'city', 1).reason).toBe('setter-error');
  });
});

describe('GRID-A03-F14 computed columns', () => {
  const calc = () => {
    const calls: string[] = [];
    const c = createComputedColumns<P>({
      sourceColumnIds: ['qty', 'price'],
      columns: [
        {
          id: 'sub',
          dependsOn: ['qty', 'price'],
          valueGetter: ({ data }) => (calls.push('sub'), data.qty * data.price),
        },
        {
          id: 'tax',
          dependsOn: ['sub'],
          valueGetter: ({ getValue }) => (
            calls.push('tax'),
            (getValue('sub') as number) * 0.1
          ),
        },
        {
          id: 'total',
          dependsOn: ['sub', 'tax'],
          valueGetter: ({ getValue }) => (
            calls.push('total'),
            (getValue('sub') as number) + (getValue('tax') as number)
          ),
        },
      ],
    });
    return { c, calls };
  };
  it('resolves transitive dependents in topological order', () => {
    const { c } = calc();
    expect(c.getDependents(['qty'])).toEqual(['sub', 'tax', 'total']);
    expect(c.getDependents(['tax'])).toEqual(['total']);
    expect(c.getDependents(['salary'])).toEqual([]);
  });
  it('evaluates each dependency once per change', () => {
    const { c, calls } = calc();
    const out = c.computeRow(mk()[0] as P, c.getDependents(['qty']));
    expect(out).toEqual({ sub: 10, tax: 1, total: 11 });
    expect(calls).toEqual(['sub', 'tax', 'total']);
    expect(c.getInvocationCount()).toBe(3);
  });
  it('detects cycles and unknown columns at definition time', () => {
    expect(() =>
      createComputedColumns<P>({
        columns: [
          { id: 'a', dependsOn: ['b'] },
          { id: 'b', dependsOn: ['a'] },
        ],
      }),
    ).toThrow(/cycle detected: a -> b -> a/);
    expect(() =>
      createComputedColumns<P>({
        sourceColumnIds: ['qty'],
        columns: [{ id: 'a', dependsOn: ['ghost'] }],
      }),
    ).toThrow(/unknown column "ghost"/);
  });
  it('reports only dependents via the setter pipeline, and honours disabling', () => {
    const { c } = calc();
    const api = grid();
    const events: { refreshedColumnIds: readonly string[] }[] = [];
    const s = createValueSetters(api, {
      columns: [
        { id: 'qty', field: 'qty' },
        { id: 'salary', field: 'salary' },
      ],
      computed: c,
      onCellValueChanged: (e) => events.push(e),
    });
    s.setDataValue('p1', 'qty', 7, 'edit');
    s.setDataValue('p1', 'salary', 5);
    c.setEnabled(false);
    s.setDataValue('p1', 'qty', 9);
    expect(events.map((e) => e.refreshedColumnIds)).toEqual([
      ['sub', 'tax', 'total'],
      [],
      [],
    ]);
    expect(c.getValue(api.getRowNode('p1')?.data as P, 'total')).toBeCloseTo(
      49.5,
    );
  });
});

describe('GRID-A03-F15 row node update API', () => {
  const setup = () => {
    const api = grid();
    const cellEvents: unknown[] = [];
    const rowEvents: unknown[] = [];
    const setters = createValueSetters(api, {
      columns: [{ id: 'salary', field: 'salary' }],
      onCellValueChanged: (e) => cellEvents.push(e),
    });
    const warn = vi.fn();
    const nodes = createRowNodeUpdates(api, {
      getRowId: (r) => r.id,
      setters,
      onRowDataChanged: (e) => rowEvents.push(e),
      onWarning: warn,
    });
    return { api, nodes, cellEvents, rowEvents, warn };
  };
  it('setData replaces the row and fires a row event', () => {
    const { api, nodes, rowEvents } = setup();
    const node = nodes.getRowNode('p1');
    expect(node?.setData({ ...mk()[0]!, salary: 999 })).toBe(true);
    expect(api.getRowNode('p1')?.data.salary).toBe(999);
    expect(rowEvents).toEqual([
      { rowId: 'p1', source: 'api', kind: 'setData' },
    ]);
  });
  it('setDataValue runs the pipeline with source api', () => {
    const { nodes, cellEvents } = setup();
    nodes.getRowNode('p2')?.setDataValue('salary', 42);
    expect(cellEvents).toEqual([
      expect.objectContaining({ source: 'api', newValue: 42 }),
    ]);
  });
  it('updateData fires no edit events', () => {
    const { api, nodes, cellEvents, rowEvents } = setup();
    expect(nodes.getRowNode('p3')?.updateData({ salary: 7 })).toBe(true);
    expect(api.getRowNode('p3')?.data.salary).toBe(7);
    expect(cellEvents).toHaveLength(0);
    expect(rowEvents).toHaveLength(0);
  });
  it('refuses a different id with a warning; unknown node is undefined; sort re-evaluates', () => {
    const { api, nodes, warn } = setup();
    expect(nodes.getRowNode('p1')?.setData({ ...mk()[0]!, id: 'zz' })).toBe(
      false,
    );
    expect(warn).toHaveBeenCalled();
    expect(nodes.getRowNode('nope')).toBeUndefined();
    api.setSort([{ columnId: 'salary', direction: 'asc' }]);
    nodes.getRowNode('p1')?.updateData({ salary: 1000 });
    expect(api.getVisibleRows().at(-1)?.id).toBe('p1');
  });
});

describe('GRID-A03-F19 mixed transactions', () => {
  const setup = (n = 5) => {
    const api = grid(mk(n));
    const applied = vi.fn();
    const summary = vi.fn();
    const tx = createRowTransactions(api, {
      getRowId: (r) => r.id,
      onTransactionApplied: applied,
      onSummary: summary,
    });
    let renders = 0;
    api.subscribe(
      (s) => s.rows,
      () => renders++,
    );
    return { api, tx, applied, summary, renders: () => renders };
  };
  const row = (id: string, salary = 1): P => ({ ...mk(1)[0]!, id, salary });
  it('applies remove, update, add in one render with one callback and a summary', () => {
    const { api, tx, applied, summary, renders } = setup();
    const r = tx.applyTransaction({
      remove: [{ id: 'p1' }],
      update: [row('p2', 50)],
      add: [row('n1'), row('n2')],
    });
    expect(renders()).toBe(1);
    expect(applied).toHaveBeenCalledTimes(1);
    expect(applied).toHaveBeenCalledWith(r);
    expect(r.summary).toBe('2 added, 1 updated, 1 removed');
    expect(summary).toHaveBeenCalledWith('2 added, 1 updated, 1 removed');
    expect(api.getState().rows.map((x) => x.id)).toEqual([
      'p2',
      'p3',
      'p4',
      'p5',
      'n1',
      'n2',
    ]);
  });
  it('reports invalid entries as rejected without blocking valid ones', () => {
    const { api, tx } = setup(2);
    const r = tx.applyTransaction({
      add: [null as unknown as P, row('n1')],
      update: [7 as unknown as P],
    });
    expect(r.rejected).toEqual([
      { id: '', inputIndex: 0, reason: 'invalid-entry' },
      { id: '', inputIndex: 0, reason: 'invalid-entry' },
    ]);
    expect(r.add.map((n) => n.id)).toEqual(['n1']);
    expect(api.getState().rows).toHaveLength(3);
  });
  it('conflicts: remove+update is missing; remove+add replaces', () => {
    const { api, tx } = setup(2);
    const r = tx.applyTransaction({
      remove: [{ id: 'p1' }],
      update: [row('p1', 9)],
      add: [row('p2', 3)],
    });
    expect(r.missing.map((m) => m.id)).toContain('p1');
    expect(r.rejected.map((x) => x.reason)).toEqual(['duplicate-id']);
    const r2 = tx.applyTransaction({
      remove: [{ id: 'p2' }],
      add: [row('p2', 3)],
    });
    expect(r2.add).toHaveLength(1);
    expect(r2.remove).toHaveLength(1);
    expect(api.getState().rows.map((x) => x.id)).toEqual(['p2']);
  });
  it('no-op transaction renders nothing and keeps an empty summary', () => {
    const { tx, renders, summary } = setup();
    tx.applyTransaction({});
    expect(renders()).toBe(0);
    expect(summary).not.toHaveBeenCalled();
  });
  it('handles 100,000 items in budget', () => {
    const { tx } = setup(1);
    const t0 = performance.now();
    const r = tx.applyTransaction({
      add: Array.from({ length: 100000 }, (_, i) => row(`b${i}`)),
    });
    expect(r.add).toHaveLength(100000);
    expect(performance.now() - t0).toBeLessThan(5000);
  });
});

describe('GRID-A03-F20 delta from snapshots', () => {
  const setup = (mode: 'reference' | 'deep' | 'custom', extra = {}) => {
    const api = grid(mk(4));
    const onUpdated = vi.fn();
    const delta = createRowDelta(api, {
      getRowId: (r) => r.id,
      deltaMode: mode,
      onRowDataUpdated: onUpdated,
      onWarning: () => undefined,
      ...extra,
    });
    return { api, delta, onUpdated };
  };
  const copy = (rows: readonly P[]) =>
    rows.map((r) => ({ ...r, address: { ...r.address } }));
  it('computes adds, updates, removes matching the set differences', () => {
    const { api, delta, onUpdated } = setup('deep');
    const snap = copy(api.getState().rows).filter((r) => r.id !== 'p1');
    snap[0]!.salary = 7;
    snap.push({ ...mk(1)[0]!, id: 'new' });
    const s = delta.applySnapshot(snap);
    expect(s).toMatchObject({
      added: ['new'],
      updated: ['p2'],
      removed: ['p1'],
      unchanged: 2,
    });
    expect(onUpdated).toHaveBeenCalledWith(s);
    expect(api.getState().rows.map((r) => r.id)).toEqual([
      'p2',
      'p3',
      'p4',
      'new',
    ]);
  });
  it('reference mode treats new instances as updates; deep does not', () => {
    const a = setup('reference');
    expect(
      a.delta.applySnapshot(copy(a.api.getState().rows)).updated,
    ).toHaveLength(4);
    const b = setup('deep');
    const before = b.api.getState().rows;
    const s = b.delta.applySnapshot(copy(before));
    expect(s.updated).toHaveLength(0);
    expect(b.api.getState().rows).toBe(before);
  });
  it('custom rowEquals overrides and is required', () => {
    const { api, delta } = setup('custom', {
      rowEquals: (x: P, y: P) => x.id === y.id,
    });
    const snap = copy(api.getState().rows).map((r) => ({ ...r, salary: 1 }));
    expect(delta.applySnapshot(snap).updated).toHaveLength(0);
    expect(() =>
      createRowDelta(api, { getRowId: (r) => r.id, deltaMode: 'custom' }),
    ).toThrow(/rowEquals/);
  });
  it('applies order changes; applyOrder false keeps current order', () => {
    const { api, delta } = setup('deep');
    delta.applySnapshot(copy(api.getState().rows).reverse());
    expect(api.getState().rows.map((r) => r.id)).toEqual([
      'p4',
      'p3',
      'p2',
      'p1',
    ]);
    const k = setup('deep', { applyOrder: false });
    k.delta.applySnapshot(copy(k.api.getState().rows).reverse());
    expect(k.api.getState().rows.map((r) => r.id)).toEqual([
      'p1',
      'p2',
      'p3',
      'p4',
    ]);
  });
  it('duplicate ids: last wins and are reported', () => {
    const { delta } = setup('deep');
    const snap = copy(mk(4));
    snap.push({ ...snap[0]!, salary: 77 });
    const s = delta.applySnapshot(snap);
    expect(s.duplicates).toEqual(['p1']);
    expect(s.rows.find((r) => r.id === 'p1')?.salary).toBe(77);
  });
  it('deepEqual handles Date, arrays, NaN', () => {
    expect(
      deepEqual(
        { d: new Date(5), a: [1, { b: NaN }] },
        { d: new Date(5), a: [1, { b: NaN }] },
      ),
    ).toBe(true);
    expect(deepEqual({ a: [1] }, { a: [2] })).toBe(false);
    expect(deepEqual(new Date(1), new Date(2))).toBe(false);
  });
  it('diffs 100,000 rows within budget', () => {
    const base = mk(100000);
    const api = grid(base);
    const delta = createRowDelta(api, {
      getRowId: (r) => r.id,
      deltaMode: 'deep',
    });
    const snap = base.map((r, i) =>
      i % 20 === 0 ? { ...r, salary: 1 } : { ...r },
    );
    const s = delta.applySnapshot(snap);
    expect(s.updated).toHaveLength(5000);
    expect(s.durationMs).toBeLessThan(3000);
  });
});
