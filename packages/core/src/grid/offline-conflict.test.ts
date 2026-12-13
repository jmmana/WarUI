import { describe, expect, it } from 'vitest';
import {
  createConflictResolver,
  type WarGridConflictDecision,
} from './offline-conflict.js';

const edit = {
  rowId: 'r1',
  base: { qty: 1, note: 'a' },
  changes: { qty: 5, note: 'b' },
};
const server = { row: { qty: 9, note: 'a' } };

describe('createConflictResolver', () => {
  it('detects conflicts by value comparison and applies client-wins', () => {
    const log: WarGridConflictDecision[] = [];
    const r = createConflictResolver({
      policy: 'client-wins',
      onDecision: (d) => log.push(d),
    });
    expect(r.replay(edit, server)).toEqual({ qty: 5, note: 'b' });
    expect(log[0]?.result).toBe('applied');
  });
  it('server-wins drops the edit', () => {
    const r = createConflictResolver({ policy: 'server-wins' });
    expect(r.replay(edit, server)).toBeUndefined();
  });
  it('field-merge keeps non-overlapping changes', () => {
    const r = createConflictResolver({ policy: 'field-merge' });
    expect(r.replay(edit, server)).toEqual({ note: 'b' });
  });
  it('uses the row version field when present', () => {
    const r = createConflictResolver({
      policy: 'server-wins',
      rowVersionField: 'v',
    });
    const e = { rowId: 'r', baseVersion: 1, changes: { a: 1 } };
    expect(r.replay(e, { row: { v: 1 } })).toEqual({ a: 1 });
    expect(r.replay(e, { row: { v: 2 } })).toBeUndefined();
  });
  it('keeps manual conflicts pending until resolved by field', () => {
    const log: WarGridConflictDecision[] = [];
    const r = createConflictResolver({
      policy: 'manual',
      onDecision: (d) => log.push(d),
    });
    expect(r.replay(edit, server)).toBeUndefined();
    expect(r.pending()[0]?.fields).toEqual(['qty']);
    expect(r.resolveConflict('r1', { qty: 'client' })).toEqual({ qty: 5 });
    expect(r.pending()).toHaveLength(0);
    expect(log.map((d) => d.result)).toEqual(['pending', 'applied']);
  });
  it('handles server-deleted rows', () => {
    const r = createConflictResolver({ policy: 'manual' });
    r.replay(edit, { deleted: true, row: {} });
    expect(r.pending()[0]?.serverDeleted).toBe(true);
    expect(r.resolveConflict('r1', {})).toBeUndefined();
  });
});
