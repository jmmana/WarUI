import { expect, it } from 'vitest';
import { createCheckboxSweep } from './checkbox-sweep.js';

const rows = [
  { key: 'a' },
  { key: 'b' },
  { key: 'c', disabled: true },
  { key: 'd' },
];
it('selects eligible visited rows once, skipping disabled ones', () => {
  const calls: unknown[] = [];
  const s = createCheckboxSweep(
    rows,
    () => [],
    (k, i) => calls.push([k, i]),
  );
  s.begin('a');
  s.visit('d');
  s.visit('b');
  s.visit('d');
  s.end();
  expect(calls).toEqual([[['a', 'b', 'd'], 'select']]);
});
it('deselects when the sweep starts on a checked row and cancel restores', () => {
  const calls: unknown[] = [];
  const s = createCheckboxSweep(
    rows,
    () => ['a', 'b'],
    (k, i) => calls.push([k, i]),
  );
  s.begin('a');
  s.visit('b');
  expect(s.cancelSelectionSweep()).toEqual(['a', 'b']);
  expect(calls).toEqual([]);
  expect(s.end()).toBeNull();
  s.begin('a');
  s.visit('b');
  expect(s.end()?.intent).toBe('deselect');
});
it('reports auto-scroll near the viewport edges', () => {
  const s = createCheckboxSweep(
    rows,
    () => [],
    () => undefined,
  );
  expect(s.autoScroll(5, 0, 300)).toBe(0);
  s.begin('a');
  expect(s.autoScroll(5, 0, 300)).toBe(-1);
  expect(s.autoScroll(295, 0, 300)).toBe(1);
});
