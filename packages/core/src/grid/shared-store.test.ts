import { describe, expect, it } from 'vitest';
import { createStore } from './shared-store.js';

interface R {
  id: string;
  status: string;
}
const make = () =>
  createStore<R>(
    [
      { id: '1', status: 'open' },
      { id: '2', status: 'done' },
    ],
    (r) => r.id,
  );

describe('createStore', () => {
  it('shows changes in every view while filters stay independent', () => {
    const s = make();
    const open = s.createView({ filter: (r) => r.status === 'open' });
    const all = s.createView();
    s.update('2', { status: 'open' });
    expect(open.rows()).toHaveLength(2);
    s.add({ id: '3', status: 'done' });
    expect(all.rows()).toHaveLength(3);
    expect(open.rows()).toHaveLength(2);
  });
  it('removes records everywhere and clears selection', () => {
    const s = make();
    const v = s.createView();
    v.select('1');
    let n = 0;
    v.onChange(() => (n += 1));
    s.remove('1');
    expect(v.selected()).toEqual([]);
    expect(n).toBe(1);
  });
  it('emits store changes and rejects duplicates', () => {
    const s = make();
    const types: string[] = [];
    s.onStoreChange((c) => types.push(c.type));
    s.update('1', { status: 'x' });
    expect(() => s.add({ id: '1', status: 'y' })).toThrow();
    expect(types).toEqual(['update']);
  });
  it('stops notifying a disposed view', () => {
    const s = make();
    const v = s.createView();
    let n = 0;
    v.onChange(() => (n += 1));
    v.dispose();
    s.update('1', { status: 'z' });
    expect(n).toBe(0);
  });
});
