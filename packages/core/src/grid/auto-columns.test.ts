import { describe, expect, it } from 'vitest';
import { deriveGridColumns } from './auto-columns.js';

describe('auto columns', () => {
  it('flattens nested fields and humanises headers', () => {
    const c = deriveGridColumns([
      { id: 1, firstName: 'a', address: { city: 'x' } },
      { id: 2, extra: 1 },
    ]);
    expect(c.map((x) => x.field)).toEqual([
      'id',
      'firstName',
      'address.city',
      'extra',
    ]);
    expect(c[1]?.header).toBe('First Name');
  });
  it('applies overrides', () => {
    expect(
      deriveGridColumns([{ a: 1 }], { a: { header: 'Alpha' } })[0]?.header,
    ).toBe('Alpha');
  });
});
