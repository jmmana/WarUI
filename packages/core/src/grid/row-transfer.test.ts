import { describe, expect, it } from 'vitest';
import {
  dropIndex,
  keyboardMove,
  transferRows,
  type TransferTarget,
} from './row-transfer.js';

interface R {
  id: string;
  n?: number;
}
const grid = (
  id: string,
  init: R[],
  extra: Partial<TransferTarget<R>> = {},
) => {
  let rows = [...init];
  const g: TransferTarget<R> & { all: () => R[] } = {
    id,
    rows: () => rows,
    insert: (r, i) =>
      void (rows = [...rows.slice(0, i), ...r, ...rows.slice(i)]),
    remove: (ids) => void (rows = rows.filter((r) => !ids.includes(r.id))),
    all: () => rows,
    ...extra,
  };
  return g;
};
describe('GRID-A26-F09 drag rows between grids', () => {
  it('inserts at the indicated index and moves or copies', () => {
    expect(dropIndex(1, 'bottom', 3)).toBe(2);
    expect(dropIndex(0, 'top', 3)).toBe(0);
    const a = grid('a', [{ id: '1' }, { id: '2' }]);
    const b = grid('b', [{ id: 'x' }, { id: 'y' }]);
    const r = transferRows(a, b, ['1'], 1);
    expect(b.all().map((x) => x.id)).toEqual(['x', '1', 'y']);
    expect(a.all().map((x) => x.id)).toEqual(['2']);
    expect(r.index).toBe(1);
    const c = grid('c', [{ id: '2' }]);
    transferRows(a, c, ['2'], 0, { dropMode: 'copy' });
    expect(a.all()).toHaveLength(1);
  });
  it('lets beforeRowDrop veto or transform, and fires rowDropped with both grids', () => {
    const events: unknown[] = [];
    const a = grid('a', [{ id: '1', n: 1 }]);
    const b = grid('b', []);
    expect(
      transferRows(a, b, ['1'], 0, { beforeRowDrop: () => false }).reason,
    ).toBe('vetoed');
    transferRows(a, b, ['1'], 0, {
      transformOnDrop: (r) => ({ ...r, n: 9 }),
      beforeRowDrop: ({ rows }) =>
        rows.map((r) => ({ ...r, n: (r.n ?? 0) + 1 })),
      onRowDropped: (e) => events.push(e),
    });
    expect(b.all()[0]).toEqual({ id: '1', n: 10 });
    expect(events).toEqual([
      { source: 'a', target: 'b', rows: [{ id: '1', n: 10 }], index: 0 },
    ]);
  });
  it('handles non-target grids, sorted targets, duplicate keys and the keyboard path', () => {
    const a = grid('a', [{ id: '1' }, { id: '2' }]);
    expect(
      transferRows(a, grid('n', [], { acceptsDrops: false }), ['1'], 0).reason,
    ).toBe('not-a-target');
    const sorted = grid('s', [{ id: 'q' }, { id: 'r' }], { sorted: true });
    expect(transferRows(a, sorted, ['1'], 0).index).toBe(2);
    const dup = grid('d', [{ id: '2' }]);
    transferRows(a, dup, ['2'], 0, {
      dropMode: 'copy',
      resolveDuplicate: (r) => ({ ...r, id: r.id + '-copy' }),
    });
    expect(dup.all().map((r) => r.id)).toEqual(['2-copy', '2']);
    const t = grid('t', [{ id: 'x' }, { id: 'y' }]);
    keyboardMove(a, t, ['2'], 'x');
    expect(t.all().map((r) => r.id)).toEqual(['x', '2', 'y']);
  });
});
