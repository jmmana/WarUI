import { expect, it } from 'vitest';
import {
  fillTreeGaps,
  isGeneratedRow,
  rowsForExport,
  rowsForSave,
} from './tree-gap-fill.js';

const rows = [
  { path: 'A/B/C', qty: 2 },
  { path: 'A/B/D', qty: 3 },
  { path: 'A', qty: 0 },
];
it('creates one generated row per missing level with aggregates', () => {
  const out = fillTreeGaps(rows, { aggregate: ['qty'] });
  expect(out.map((r) => r.path)).toEqual(['A', 'A/B', 'A/B/C', 'A/B/D']);
  const b = out.find((r) => r.path === 'A/B')!;
  expect(isGeneratedRow(b)).toBe(true);
  expect(b['qty']).toBe(5);
  expect(isGeneratedRow(out[0]!)).toBe(false);
});
it('leaves generated rows out of saves and exports unless enabled', () => {
  const out = fillTreeGaps(rows);
  expect(rowsForSave(out)).toHaveLength(3);
  expect(rowsForExport(out)).toHaveLength(3);
  expect(rowsForExport(out, { exportGeneratedRows: true })).toHaveLength(4);
});
it('lets a real row replace a generated one and honours the separator', () => {
  const later = fillTreeGaps([...rows, { path: 'A/B', qty: 1 }]);
  expect(later.filter((r) => r.path === 'A/B')).toHaveLength(1);
  expect(isGeneratedRow(later.find((r) => r.path === 'A/B')!)).toBe(false);
  expect(
    fillTreeGaps([{ path: 'x.y.z' }], { separator: '.' }).map((r) => r.path),
  ).toEqual(['x', 'x.y', 'x.y.z']);
});
