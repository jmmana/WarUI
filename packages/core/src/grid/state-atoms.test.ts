// @vitest-environment node
import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createAtom, type GridStateAtoms } from './state-atoms.js';
import type { GridSort } from './state.js';

interface Row {
  id: string;
  n: number;
  name: string;
}
const rows: Row[] = Array.from({ length: 8 }, (_, i) => ({
  id: `r${i}`,
  n: i,
  name: i % 2 ? 'odd' : 'even',
}));
const make = (stateAtoms: GridStateAtoms, extra: object = {}) =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'n', field: 'n', sortable: true },
      { id: 'name', field: 'name', sortable: true },
    ],
    getRowId: (row) => row.id,
    stateAtoms,
    ...extra,
  });
const desc: readonly GridSort[] = [{ columnId: 'n', direction: 'desc' }];

it('an external sorting update changes row order and notifies once', () => {
  const sort = createAtom<readonly GridSort[]>([]);
  const api = make({ sort });
  const seen = vi.fn();
  api.subscribeSlice('sort', seen);
  sort.set(desc);
  expect(api.getVisibleRows()[0]?.id).toBe('r7');
  expect(api.getSortModel()).toEqual(desc);
  expect(seen).toHaveBeenCalledTimes(1);
});

it('grid commands write to the atom, which is the shared source of truth', () => {
  const sort = createAtom<readonly GridSort[]>([]);
  const seen = vi.fn();
  sort.subscribe(seen);
  const api = make({ sort });
  api.setSort(desc);
  expect(sort.get()).toEqual(desc);
  expect(seen).toHaveBeenCalledTimes(1);
});

it('the atom initial value is applied at creation', () => {
  const sort = createAtom<readonly GridSort[]>(desc);
  const api = make({ sort });
  expect(api.getVisibleRows()[0]?.id).toBe('r7');
});

it('changing only the filter leaves the sort subscriber untouched', () => {
  const filter = createAtom<{ columnId: string; text: string } | undefined>(
    undefined,
  );
  const sort = createAtom<readonly GridSort[]>([]);
  const api = make({ sort, filter });
  const sortSeen = vi.fn();
  const filterSeen = vi.fn();
  api.subscribeSlice('sort', sortSeen);
  api.subscribeSlice('filter', filterSeen);
  filter.set({ columnId: 'name', text: 'odd' });
  expect(api.getVisibleRows()).toHaveLength(4);
  expect(sortSeen).not.toHaveBeenCalled();
  expect(filterSeen).toHaveBeenCalledTimes(1);
  filter.set(undefined);
  expect(api.getVisibleRows()).toHaveLength(8);
});

it('selection slice stays in sync both ways', () => {
  const selection = createAtom<readonly string[]>([]);
  const api = make({ selection });
  selection.set(['r1', 'r2']);
  expect(api.getState().selection.rowIds).toEqual(['r1', 'r2']);
  api.selectRows(['r3']);
  expect(selection.get()).toEqual(['r1', 'r2', 'r3']);
});

it('disposing the grid removes its subscriptions without disposing the host atoms', () => {
  const sort = createAtom<readonly GridSort[]>([]);
  const api = make({ sort });
  const external = vi.fn();
  sort.subscribe(external);
  const sliceSeen = vi.fn();
  api.subscribeSlice('sort', sliceSeen);
  api.dispose();
  expect(() => sort.set(desc)).not.toThrow();
  expect(sort.get()).toEqual(desc);
  expect(external).toHaveBeenCalledTimes(1);
  expect(sliceSeen).not.toHaveBeenCalled();
});

it('one atom shared across instances keeps both grids in step', () => {
  const sort = createAtom<readonly GridSort[]>([]);
  const a = make({ sort });
  const b = make({ sort });
  a.setSort(desc);
  expect(b.getVisibleRows()[0]?.id).toBe('r7');
  b.setSort([]);
  expect(a.getSortModel()).toEqual([]);
  expect(sort.get()).toEqual([]);
});

it('a rejected write reverts the grid to the atom value', () => {
  const sort = createAtom<readonly GridSort[]>([], {
    validate: (next) => next.length === 0 || next[0]?.direction === 'asc',
  });
  const api = make({ sort });
  api.setSort(desc);
  expect(api.getSortModel()).toEqual([]);
  expect(sort.get()).toEqual([]);
  api.setSort([{ columnId: 'n', direction: 'asc' }]);
  expect(sort.get()).toHaveLength(1);
});

it('reentrant atom notifications are delivered in order without recursion', () => {
  const atom = createAtom(0);
  const order: string[] = [];
  atom.subscribe((v) => {
    order.push(`a${v}`);
    if (v === 1) atom.set(2);
  });
  atom.subscribe((v) => order.push(`b${v}`));
  atom.set(1);
  expect(order).toEqual(['a1', 'b1', 'a2', 'b2']);
  expect(atom.get()).toBe(2);
});

it('a throwing subscriber does not block the others', () => {
  const atom = createAtom(0);
  const ok = vi.fn();
  atom.subscribe(() => {
    throw new Error('x');
  });
  atom.subscribe(ok);
  atom.set(1);
  expect(ok).toHaveBeenCalledTimes(1);
});
