import { describe, expect, it } from 'vitest';
import { planBulkEdit } from './bulk-edit.js';

const data: Record<string, Record<string, unknown>> = {
  r1: { n: 1, t: 'a' },
  r2: { n: 5, t: 'b' },
};
const base = {
  rowIds: ['r1', 'r2'],
  columnIds: ['n', 't'],
  getValue: (r: string, c: string) => data[r]![c],
  parse: (c: string, raw: string) =>
    c === 'n'
      ? Number.isNaN(Number(raw))
        ? { ok: false as const, error: 'not a number' }
        : { ok: true as const, value: Number(raw) }
      : { ok: true as const, value: raw },
};

describe('bulk edit', () => {
  it('commits valid cells and reports the invalid ones', () => {
    const plan = planBulkEdit({ ...base, raw: 'x' });
    expect(plan.changes.map((c) => c.columnId)).toEqual(['t', 't']);
    expect(plan.rejected).toHaveLength(2);
    expect(plan.committed).toBe(true);
  });
  it('commits nothing under all-or-nothing when a cell is invalid', () => {
    const plan = planBulkEdit({ ...base, raw: 'x', policy: 'all-or-nothing' });
    expect(plan.changes).toEqual([]);
    expect(plan.committed).toBe(false);
  });
  it('skips non-editable cells and unchanged values', () => {
    const plan = planBulkEdit({
      ...base,
      raw: '5',
      columnIds: ['n'],
      isEditable: (r) => r !== 'r1',
    });
    expect(plan.skipped).toEqual([{ rowId: 'r1', columnId: 'n' }]);
    expect(plan.changes).toEqual([]);
  });
});
