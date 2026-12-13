import { describe, expect, it } from 'vitest';
import { createGridEditApi } from './edit-api-lifecycle.js';

describe('edit api lifecycle', () => {
  it('commit writes and reports old and new', () => {
    const store: Record<string, unknown> = { 'r1:a': 1 };
    const events: string[] = [];
    const api = createGridEditApi(
      (r, c) => store[`${r}:${c}`],
      (r, c, v) => (store[`${r}:${c}`] = v),
      (n, d) => events.push(`${n}:${JSON.stringify(d)}`),
    );
    api.startEdit('r1', 'a');
    expect(api.isEditing()).toBe(true);
    api.commitEdit(2);
    expect(store['r1:a']).toBe(2);
    expect(events).toEqual([
      'editBegin:{"rowId":"r1","colId":"a"}',
      'editCommit:{"rowId":"r1","colId":"a","oldValue":1,"newValue":2}',
    ]);
  });
  it('cancel keeps the value and unchanged commit emits nothing', () => {
    const events: string[] = [];
    const api = createGridEditApi(
      () => 5,
      () => undefined,
      (n) => events.push(n),
    );
    api.startEdit('r', 'c');
    api.cancelEdit();
    api.startEdit('r', 'c');
    api.commitEdit(5);
    expect(events).toEqual(['editBegin', 'editCancel', 'editBegin']);
    expect(api.commitEdit(1)).toBe(false);
  });
});
