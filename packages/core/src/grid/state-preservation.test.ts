import { describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createRowDelta } from './row-delta.js';
import { createRowTransactions } from './row-transactions.js';
import { createStatePreserver } from './state-preservation.js';

interface R {
  id: string;
  v: number;
}
const rows = (n = 100): R[] =>
  Array.from({ length: n }, (_, i) => ({ id: `r${i}`, v: i }));

function setup(
  opts: { getRowId?: boolean; focusRestoreOnRefresh?: boolean } = {},
) {
  const grid = createGrid<R>({
    batching: 'sync',
    development: false,
    rows: rows(),
    columns: [{ id: 'v', field: 'v' }],
    ...(opts.getRowId === false ? {} : { getRowId: (r: R) => r.id }),
    selection: { mode: 'multi' },
    viewport: { rowHeight: 10 },
    ...(opts.focusRestoreOnRefresh ? { focusRestoreOnRefresh: true } : {}),
  } as never);
  let top = 0;
  grid.attachScrollContainer({
    getScrollTop: () => top,
    setScrollTop: (t) => {
      top = t;
    },
    getHeight: () => 100,
  });
  const edit = {
    current: undefined as { rowId: string; columnId: string } | undefined,
  };
  const onStatePreserved = vi.fn();
  const announce = vi.fn();
  const sp = createStatePreserver(grid, {
    getRowId: (r) => r.id,
    getEdit: () => edit.current,
    transactions: createRowTransactions(grid, { getRowId: (r) => r.id }),
    delta: createRowDelta(grid, { getRowId: (r) => r.id, deltaMode: 'deep' }),
    onStatePreserved,
    announce,
  });
  grid.selectRows(['r5', 'r7']);
  grid.setFocusedCell({ rowId: 'r7', columnId: 'v' });
  return {
    grid,
    sp,
    edit,
    onStatePreserved,
    announce,
    setTop: (t: number) => (top = t),
    getTop: () => top,
  };
}

describe('state preservation per update type', () => {
  it('survives a replacement', () => {
    const s = setup();
    const r = s.sp.replaceRows(rows().map((x) => ({ ...x })));
    expect(s.grid.getSelection()).toMatchObject({ ids: ['r5', 'r7'] });
    expect(r.selection.kept).toBe(2);
    expect(r.focus).toMatchObject({ status: 'kept', cell: { rowId: 'r7' } });
    expect(s.onStatePreserved).toHaveBeenCalledTimes(1);
    expect(r.kind).toBe('replacement');
  });

  it('survives a transaction', () => {
    const s = setup();
    const { report } = s.sp.applyTransaction({
      add: [{ id: 'new', v: 1 }],
      remove: [{ id: 'r0' }],
      update: [{ id: 'r5', v: 500 }],
    });
    expect(s.grid.getSelection()).toMatchObject({ ids: ['r5', 'r7'] });
    expect(report.focus.status).toBe('kept');
    expect(report.kind).toBe('transaction');
  });

  it('survives a delta snapshot', () => {
    const s = setup();
    const next = rows().map((x) =>
      x.id === 'r5' ? { ...x, v: -1 } : { ...x },
    );
    const report = s.sp.applySnapshot(next);
    expect(s.grid.getSelection()).toMatchObject({ ids: ['r5', 'r7'] });
    expect(report.focus.cell?.rowId).toBe('r7');
    expect(report.kind).toBe('delta');
  });

  it('survives a refresh', () => {
    const s = setup();
    const report = s.sp.refresh(() => undefined);
    expect(report.selection.kept).toBe(2);
    expect(report.kind).toBe('refresh');
  });

  it('puts back selection and focus an update lost, by id', () => {
    const s = setup();
    const { report } = s.sp.run('refresh', () => {
      s.grid.clearSelection();
      s.grid.setFocusedCell(undefined);
    });
    expect(s.grid.getSelection()).toMatchObject({ ids: ['r5', 'r7'] });
    expect(report.selection.restored).toEqual(['r5', 'r7']);
    expect(report.focus.status).toBe('restored');
    expect(s.grid.getFocusedCell()).toEqual({ rowId: 'r7', columnId: 'v' });
  });

  it('keeps the scroll position when rows are inserted above', () => {
    const s = setup();
    s.grid.scrollToRow('r50', 'start');
    expect(s.grid.getViewport().anchorRowId).toBe('r50');
    const r = s.sp.applyTransaction({
      add: Array.from({ length: 10 }, (_, i) => ({ id: `top${i}`, v: i })),
      addIndex: 0,
    });
    expect(s.grid.getViewport().anchorRowId).toBe('r50');
    expect(['kept', 'adjusted']).toContain(r.report.scroll.status);
  });

  it('reports removed selected rows and a removed focused row', () => {
    const s = setup();
    const { report } = s.sp.applyTransaction({ remove: [{ id: 'r7' }] });
    expect(report.selection.dropped).toEqual(['r7']);
    expect(report.selection.kept).toBe(1);
    expect(['lost', 'moved']).toContain(report.focus.status);
  });

  it('moves focus to a neighbour when focusRestoreOnRefresh is on', () => {
    const s = setup({ focusRestoreOnRefresh: true });
    const { report } = s.sp.applyTransaction({ remove: [{ id: 'r7' }] });
    expect(report.focus.status).toBe('moved');
    expect(report.focus.cell?.rowId).toBe('r8');
  });

  it('flags a conflict instead of overwriting an active edit, and announces it', () => {
    const s = setup();
    s.edit.current = { rowId: 'r5', columnId: 'v' };
    const { report } = s.sp.applyTransaction({
      update: [{ id: 'r5', v: 999 }],
    });
    expect(report.edit.status).toBe('conflict');
    expect(report.edit.conflict).toMatchObject({
      kind: 'updated',
      previousValue: 5,
      value: 999,
    });
    expect(s.announce).toHaveBeenCalledWith(
      'Row r5 was updated while you were editing v',
    );
  });

  it('keeps an edit when the edited row is untouched, flags a removed edited row', () => {
    const s = setup();
    s.edit.current = { rowId: 'r5', columnId: 'v' };
    expect(
      s.sp.applyTransaction({ update: [{ id: 'r6', v: 1 }] }).report.edit
        .status,
    ).toBe('kept');
    expect(s.announce).not.toHaveBeenCalled();
    const removed = s.sp.applyTransaction({ remove: [{ id: 'r5' }] }).report;
    expect(removed.edit.conflict?.kind).toBe('removed');
  });

  it('warns when no getRowId is configured and can be switched off', () => {
    const grid = createGrid<R>({
      batching: 'sync',
      development: false,
      rows: rows(5),
      columns: [{ id: 'v', field: 'v' }],
    });
    const sp = createStatePreserver(grid);
    expect(sp.replaceRows(rows(5)).warnings[0]).toMatch(/getRowId/);
    const off = createStatePreserver(grid, { preserveStateOnUpdate: false });
    const r = off.replaceRows(rows(3));
    expect(r.warnings.join()).toMatch(/off/);
    expect(grid.getState().rows).toHaveLength(3);
  });

  it('throws without a configured engine for transactions or snapshots', () => {
    const grid = createGrid<R>({
      batching: 'sync',
      development: false,
      rows: rows(2),
      columns: [{ id: 'v', field: 'v' }],
      getRowId: (r) => r.id,
    });
    const sp = createStatePreserver(grid, { getRowId: (r) => r.id });
    expect(() => sp.applyTransaction({})).toThrow();
    expect(() => sp.applySnapshot([])).toThrow();
    expect(sp.getLastReport()).toBeUndefined();
  });
});
