import { describe, expect, it } from 'vitest';
import { createGridFixture } from './seeded-fixtures.js';

describe('seeded fixtures', () => {
  const schema = { n: (r: () => number) => Math.floor(r() * 100) };
  it('is deterministic per seed', () => {
    expect(createGridFixture(7, 5, schema)).toEqual(
      createGridFixture(7, 5, schema),
    );
    expect(createGridFixture(7, 5, schema)).not.toEqual(
      createGridFixture(8, 5, schema),
    );
  });
  it('assigns ids', () => {
    expect(createGridFixture(1, 2, schema).map((r) => r.id)).toEqual([
      'row-1',
      'row-2',
    ]);
  });
});
