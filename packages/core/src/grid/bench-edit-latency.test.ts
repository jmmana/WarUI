import { describe, expect, it } from 'vitest';
import {
  batchEditReport,
  cloneRowsForEdit,
  createEditPhaseTimer,
} from './bench-edit-latency.js';

describe('edit latency', () => {
  it('times phases', () => {
    let t = 0;
    const timer = createEditPhaseTimer(() => t);
    timer.start('commit');
    t = 7;
    timer.end('commit');
    expect(timer.samples('commit')).toEqual([7]);
    timer.end('validate');
    expect(timer.samples('validate')).toEqual([]);
  });
  it('reports batch totals', () => {
    expect(batchEditReport(100, 50, 12)).toEqual({
      totalMs: 100,
      perCellMs: 2,
      validatorMs: 12,
    });
    expect(batchEditReport(10, 0).validatorMs).toBeNull();
  });
  it('edits copies', () => {
    const rows = [{ a: 1 }];
    cloneRowsForEdit(rows)[0]!.a = 2;
    expect(rows[0]!.a).toBe(1);
  });
});
