import { expect, it } from 'vitest';
import { createComposedSelection } from './selection-composition.js';

const range = { r1: 0, c1: 0, r2: 1, c2: 1 };
it('keeps every kind in coexistence and clears one kind alone', () => {
  const s = createComposedSelection();
  s.select('row', 'a');
  s.select('column', 'price');
  s.select('range', range);
  expect(s.snapshot()).toEqual({
    rows: ['a'],
    columns: ['price'],
    ranges: [range],
  });
  expect(s.clear('range')).toEqual({
    rows: ['a'],
    columns: ['price'],
    ranges: [],
  });
});
it('clears the other kinds in exclusive mode', () => {
  const s = createComposedSelection({ selectionComposition: 'exclusive' });
  s.select('row', 'a');
  s.select('range', range);
  expect(s.snapshot()).toEqual({ rows: [], columns: [], ranges: [range] });
});
it('honours per-axis multiplicity', () => {
  const s = createComposedSelection({
    rowSelectionMode: 'single',
    columnSelectionMode: 'none',
  });
  s.select('row', 'a');
  s.select('row', 'b');
  s.select('column', 'x');
  expect(s.snapshot().rows).toEqual(['b']);
  expect(s.snapshot().columns).toEqual([]);
});
