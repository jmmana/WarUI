import { expect, it } from 'vitest';
import { createAlwaysEditing } from './always-editing.js';

const make = (extra = {}) => {
  const data: Record<string, number> = { r0: 1, r1: 2, r2: 3 };
  const log: unknown[] = [];
  const ed = createAlwaysEditing({
    rowCount: 1000,
    getRowId: (i) => `r${i}`,
    getValue: (r) => data[r] ?? 0,
    commit: (r, c, v) => log.push([r, c, v]),
    buffer: 2,
    ...extra,
  });
  return { ed, log };
};
it('creates editors only for the viewport plus buffer and binds fresh values', () => {
  const { ed } = make();
  expect(ed.slots(100, 104, ['a', 'b'])).toHaveLength(
    (104 + 2 - (100 - 2) + 1) * 2,
  );
  expect(ed.created()).toBeLessThan(40);
  expect(ed.slots(0, 1, ['a'])[0]?.value).toBe(1);
});
it('commits on change or on blur and keeps pending text across scrolling', () => {
  const blur = make();
  blur.ed.input('r0', 'a', 9);
  expect(blur.log).toEqual([]);
  expect(blur.ed.slots(500, 501, ['a'])).not.toHaveLength(0);
  expect(blur.ed.pending('r0', 'a')).toBe(9);
  blur.ed.blur('r0', 'a');
  expect(blur.log).toEqual([['r0', 'a', 9]]);
  const change = make({ commitOn: 'change' });
  change.ed.input('r1', 'a', 5);
  expect(change.log).toHaveLength(1);
});
it('keeps read-only and validation rules and separates caret from cell keys', () => {
  const { ed, log } = make({
    isReadOnly: (r: string) => r === 'r0',
    validate: (_c: string, v: unknown) => (v === '' ? 'Required' : null),
    commitOn: 'change',
  });
  ed.input('r0', 'a', 4);
  expect(ed.input('r1', 'a', '')).toBe('Required');
  expect(log).toEqual([]);
  expect(ed.slots(0, 0, ['a'])[0]?.readOnly).toBe(true);
  expect(ed.keyAction('ArrowLeft', false, true)).toBe('caret');
  expect(ed.keyAction('ArrowLeft', true, true)).toBe('cell');
});
