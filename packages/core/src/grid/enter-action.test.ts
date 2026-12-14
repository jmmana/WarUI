import { expect, it } from 'vitest';
import { resolveEnter, type EnterState } from './enter-action.js';

const base: EnterState = {
  editing: false,
  writable: true,
  row: 0,
  col: 0,
  rows: 3,
  cols: 2,
};
it('opens the editor on a writable cell', () => {
  expect(resolveEnter(base).type).toBe('open-editor');
  expect(resolveEnter({ ...base, writable: false }).type).toBe('move');
});
it('commits and moves once, or keeps an invalid editor', () => {
  expect(resolveEnter({ ...base, editing: true })).toEqual({
    type: 'commit',
    row: 1,
    col: 0,
  });
  expect(
    resolveEnter({ ...base, editing: true }, { direction: 'right' }),
  ).toEqual({ type: 'commit', row: 0, col: 1 });
  expect(resolveEnter({ ...base, editing: true, valid: false }).type).toBe(
    'keep-editor',
  );
});
it('ignores IME and nested controls and applies the boundary policy', () => {
  expect(resolveEnter({ ...base, composing: true }).type).toBe('ignore');
  expect(resolveEnter({ ...base, nestedControl: true }).type).toBe('ignore');
  const last = { ...base, writable: false, row: 2 };
  expect(resolveEnter(last, { boundary: 'wrap' })).toEqual({
    type: 'move',
    row: 0,
    col: 0,
  });
  expect(resolveEnter(last, { boundary: 'exit' }).type).toBe('exit');
  expect(resolveEnter(last)).toEqual({ type: 'move', row: 2, col: 0 });
});
