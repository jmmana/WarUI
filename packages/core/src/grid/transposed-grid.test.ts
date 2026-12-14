import { describe, expect, it } from 'vitest';
import { transposeGridRows } from './transposed-grid.js';

describe('transposed grid', () => {
  const rows = [
    { name: 'Ada', age: 36, city: 'London' },
    { name: 'Alan', age: 41, city: 'Wilmslow' },
  ];
  it('turns records into columns', () => {
    const t = transposeGridRows(rows, 'name');
    expect(t.columns.map((c) => c.id)).toEqual(['Ada', 'Alan']);
    expect(t.rows).toEqual([
      { field: 'age', Ada: 36, Alan: 41 },
      { field: 'city', Ada: 'London', Alan: 'Wilmslow' },
    ]);
  });
  it('limits fields', () => {
    expect(transposeGridRows(rows, 'name', ['city']).rows).toHaveLength(1);
  });
});
