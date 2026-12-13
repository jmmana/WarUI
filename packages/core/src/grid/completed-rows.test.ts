import { describe, expect, it } from 'vitest';
import { presentGridCompletedRows } from './completed-rows.js';

describe('completed rows', () => {
  const rows = [
    { id: 1, done: true },
    { id: 2, done: false },
    { id: 3, done: true },
  ];
  it('flags rows and keeps order by default', () => {
    expect(
      presentGridCompletedRows(rows, (r) => r.done).map((r) => r.className),
    ).toEqual(['grid-row-completed', '', 'grid-row-completed']);
  });
  it('moves completed rows last stably', () => {
    expect(
      presentGridCompletedRows(rows, (r) => r.done, true).map((r) => r.row.id),
    ).toEqual([2, 1, 3]);
  });
});
