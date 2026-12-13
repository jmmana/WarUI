import { describe, expect, it } from 'vitest';
import { GridVue2Adapter } from './vue2-adapter.js';

describe('vue2 adapter', () => {
  it('scoped editor gets the right row and commits one value', () => {
    const events: unknown[] = [];
    const a = new GridVue2Adapter((e, p) => events.push([e, p]));
    a.setRows([{ id: 'a' }, { id: 'b' }]);
    expect(a.scopedSlotProps('b').row?.id).toBe('b');
    a.commit('b', 5);
    a.commit('b', 5);
    expect(events).toEqual([['grid-change', { id: 'b', value: 5 }]]);
  });
  it('keeps selected keys that still exist', () => {
    const a = new GridVue2Adapter();
    a.setRows([{ id: 'a' }, { id: 'b' }]);
    a.selected = new Set(['a', 'b']);
    a.setRows([{ id: 'b' }, { id: 'c' }]);
    expect([...a.selected]).toEqual(['b']);
  });
  it('destroy and remount leaves one listener set', () => {
    const a = new GridVue2Adapter();
    a.mounted();
    a.beforeDestroy();
    a.mounted();
    expect(a.listeners).toBe(1);
  });
});
