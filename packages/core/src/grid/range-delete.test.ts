import { describe, expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import {
  createRangeDelete,
  type RangeCellChange,
  type RangeClear,
  type RangeDeleteOptions,
} from './range-delete.js';
import type { CellRange } from './range-selection.js';

interface Row {
  id: number;
  name: string;
  qty: number | null;
  req: string | null;
  note: string;
}

const data = (): Row[] => [
  { id: 1, name: 'a', qty: 5, req: 'x', note: 'n1' },
  { id: 2, name: 'b', qty: 6, req: 'y', note: 'n2' },
  { id: 3, name: 'c', qty: 7, req: 'z', note: 'n3' },
];

function setup(
  ranges: CellRange[],
  extra: Partial<RangeDeleteOptions> = {},
  history = false,
) {
  const grid = createGrid<Row>({
    rows: data(),
    batching: 'sync',
    getRowId: (r) => r.id,
    ...(history && { history: {} }),
    columns: [
      { id: 'name', field: 'name' },
      { id: 'qty', field: 'qty' },
      { id: 'req', field: 'req' },
      { id: 'note', field: 'note' },
      { id: 'total', valueGetter: (r) => (r.qty ?? 0) * 2 },
    ],
  });
  const setValues = (changes: readonly RangeCellChange[]) => {
    const visible = grid.getVisibleRows();
    const next = new Map<Row, Row>();
    for (const c of changes) {
      const row = visible[c.rowIndex] as Row;
      next.set(row, { ...(next.get(row) ?? row), [c.columnId]: c.value });
    }
    grid.setRows(grid.getState().rows.map((r) => next.get(r) ?? r));
  };
  const rd = createRangeDelete(grid, {
    selection: { getSelectedRanges: () => ranges },
    columns: [
      { id: 'name', editable: false },
      { id: 'req', required: true },
      { id: 'note', emptyValue: '' },
    ],
    setValues,
    ...extra,
  });
  return { grid, rd };
}

const block = (
  startRow: number,
  endRow: number,
  startColumn: number,
  endColumn: number,
): CellRange => ({ startRow, endRow, startColumn, endColumn });

describe('range deletion', () => {
  it('clears each cell to its emptyValue', () => {
    const { grid, rd } = setup([block(0, 0, 1, 3)], {
      rangeDelete: { validation: 'allow' },
    });
    const result = rd.clearRange();
    expect(result.status).toBe('cleared');
    expect(result.cleared).toBe(3);
    expect(grid.getState().rows[0]).toMatchObject({
      qty: null,
      req: null,
      note: '',
    });
    expect(grid.getState().rows[1]?.qty).toBe(6);
  });

  it('never changes read-only and computed cells', () => {
    const { grid, rd } = setup([block(0, 0, 0, 4)]);
    const result = rd.clearRange();
    expect(grid.getState().rows[0]?.name).toBe('a');
    expect(result.skipped.map((s) => s.reason).sort()).toEqual([
      'computed',
      'read-only',
      'required',
    ]);
    expect(result.message).toContain('Skipped 3 cells');
  });

  it('skips required cells by default', () => {
    const { grid, rd } = setup([block(0, 0, 2, 3)]);
    expect(rd.clearRange().cleared).toBe(1);
    expect(grid.getState().rows[0]?.req).toBe('x');
  });

  it('blocks everything in block-all mode', () => {
    const { grid, rd } = setup([block(0, 0, 1, 3)], {
      rangeDelete: { validation: 'block-all' },
    });
    const result = rd.clearRange();
    expect(result.status).toBe('blocked');
    expect(grid.getState().rows[0]?.qty).toBe(5);
    rd.setValidation('allow');
    expect(rd.clearRange().status).toBe('cleared');
  });

  it('lets onBeforeClear cancel', () => {
    const { grid, rd } = setup([block(0, 1, 1, 1)], {
      onBeforeClear: () => false,
    });
    expect(rd.clearRange().status).toBe('cancelled');
    expect(grid.getState().rows[0]?.qty).toBe(5);
  });

  it('reports onClear once with the cleared cells', () => {
    const events: RangeClear[] = [];
    const onClear = vi.fn((event: RangeClear) => {
      events.push(event);
    });
    const { rd } = setup([block(0, 1, 1, 1)], { onClear });
    rd.clearRange();
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(events[0]?.cells).toHaveLength(2);
  });

  it('is one undo step', () => {
    const { grid, rd } = setup(
      [block(0, 2, 1, 3)],
      {
        rangeDelete: { validation: 'allow' },
      },
      true,
    );
    rd.clearRange();
    expect(grid.getState().rows.every((r) => r.qty === null)).toBe(true);
    grid.undo();
    expect(grid.getState().rows.map((r) => r.qty)).toEqual([5, 6, 7]);
    expect(grid.getState().rows.map((r) => r.note)).toEqual(['n1', 'n2', 'n3']);
    expect(grid.canUndo()).toBe(false);
    grid.redo();
    expect(grid.getState().rows.every((r) => r.qty === null)).toBe(true);
  });

  it('asks for confirmation above the threshold', () => {
    const { grid, rd } = setup([block(0, 2, 1, 1)], {
      rangeDelete: { confirmThreshold: 2 },
    });
    expect(rd.clearRange().status).toBe('needs-confirmation');
    expect(grid.getState().rows[0]?.qty).toBe(5);
    expect(rd.clearRange({ confirmed: true }).status).toBe('cleared');
    expect(grid.getState().rows[2]?.qty).toBeNull();
  });

  it('does not ask when at or below the threshold', () => {
    const { rd } = setup([block(0, 1, 1, 1)], {
      rangeDelete: { confirmThreshold: 2 },
    });
    expect(rd.clearRange().status).toBe('cleared');
  });

  it('handles Delete and Backspace but not while editing', () => {
    let editing = true;
    const { grid, rd } = setup([block(0, 0, 1, 1)], {
      isEditing: () => editing,
    });
    expect(rd.handleKeydown({ key: 'Backspace' })).toBeUndefined();
    expect(grid.getState().rows[0]?.qty).toBe(5);
    editing = false;
    expect(rd.handleKeydown({ key: 'a' })).toBeUndefined();
    expect(
      rd.handleKeydown({ key: 'Backspace', ctrlKey: true }),
    ).toBeUndefined();
    expect(rd.handleKeydown({ key: 'Delete' })?.status).toBe('cleared');
    expect(grid.getState().rows[0]?.qty).toBeNull();
  });

  it('clamps a full-column range and counts overlaps once', () => {
    const { rd } = setup([block(0, 999, 1, 1), block(1, 2, 1, 1)]);
    expect(rd.clearRange().cleared).toBe(3);
  });

  it('reports an empty selection and already-empty cells', () => {
    expect(setup([]).rd.clearRange().status).toBe('empty');
    const { rd } = setup([block(0, 0, 1, 1)]);
    rd.clearRange();
    expect(rd.clearRange().status).toBe('unchanged');
  });

  it('validates configuration', () => {
    expect(() => setup([], { rangeDelete: { confirmThreshold: -1 } })).toThrow(
      GridConfigError,
    );
    expect(() =>
      setup([], { rangeDelete: { validation: 'nope' as never } }),
    ).toThrow(GridConfigError);
  });
});
