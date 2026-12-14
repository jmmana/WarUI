import { describe, expect, it } from 'vitest';
import { createOptimisticStore } from './optimistic-edits.js';

interface R {
  id: string;
  name: string;
  qty: number;
}
const rows: R[] = [
  { id: 'a', name: 'A', qty: 1 },
  { id: 'b', name: 'B', qty: 2 },
];

describe('optimistic edits', () => {
  it('shows an edit at once without touching confirmed rows', () => {
    const s = createOptimisticStore(rows, (r) => r.id);
    s.apply('a', { qty: 5 });
    expect(s.view()[0]).toEqual({ id: 'a', name: 'A', qty: 5 });
    expect(s.isPending('a')).toBe(true);
    expect(s.isPending('b')).toBe(false);
    expect(rows[0]!.qty).toBe(1);
  });
  it('layers several edits in order and confirms one', () => {
    const s = createOptimisticStore(rows, (r) => r.id);
    const e1 = s.apply('a', { qty: 5 });
    s.apply('a', { name: 'A2' });
    s.confirm(e1);
    expect(s.pending).toHaveLength(1);
    expect(s.view()[0]).toEqual({ id: 'a', name: 'A2', qty: 5 });
  });
  it('rolls back a refused edit', () => {
    const s = createOptimisticStore(rows, (r) => r.id);
    const id = s.apply('b', { qty: 99 });
    expect(s.rollback(id)?.rowId).toBe('b');
    expect(s.view()[1]!.qty).toBe(2);
    expect(s.rollback(id)).toBeUndefined();
  });
  it('lets the server version win and rejects unknown rows', () => {
    const s = createOptimisticStore(rows, (r) => r.id);
    const id = s.apply('a', { qty: 5 });
    s.confirm(id, { id: 'a', name: 'Server', qty: 6 });
    expect(s.view()[0]).toEqual({ id: 'a', name: 'Server', qty: 6 });
    expect(() => s.apply('zz', {})).toThrow('not found');
  });
});
