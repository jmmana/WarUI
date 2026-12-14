import { describe, expect, it } from 'vitest';
import {
  gridDefineTypedColumns,
  gridGetByPath,
  type GridPath,
} from './generic-row-typing.js';

interface Row {
  id: number;
  name: string;
  address: { city: string; geo: { lat: number } };
}
describe('generic row typing', () => {
  it('accepts valid and nested paths', () => {
    const cols = gridDefineTypedColumns<Row>(
      { field: 'name' },
      { field: 'address.city' },
      { field: 'address.geo.lat' },
    );
    expect(cols.map((c) => c.field)).toEqual([
      'name',
      'address.city',
      'address.geo.lat',
    ]);
  });
  it('rejects invalid keys at compile time', () => {
    // @ts-expect-error unknown field is rejected
    gridDefineTypedColumns<Row>({ field: 'nope' });
    const p: GridPath<Row> = 'address.geo.lat';
    expect(p).toBe('address.geo.lat');
  });
  it('reads nested values', () =>
    expect(gridGetByPath({ address: { city: 'Lima' } }, 'address.city')).toBe(
      'Lima',
    ));
});
