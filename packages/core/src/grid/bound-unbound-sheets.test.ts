import { describe, expect, it } from 'vitest';
import { convertGridSheet, isGridCellInSheet } from './bound-unbound-sheets.js';

describe('bound and unbound sheets', () => {
  const bound = {
    id: 's',
    kind: 'bound' as const,
    dataSource: 'orders',
    size: { rows: 100, columns: 26 },
  };
  it('freezes a bound sheet into an unbound one', () => {
    const u = convertGridSheet(bound, 'unbound', { A1: 5 });
    expect(u).toEqual({
      id: 's',
      kind: 'unbound',
      size: bound.size,
      cells: { A1: 5 },
    });
    expect(convertGridSheet(u, 'unbound')).toBe(u);
  });
  it('binding needs a data source', () => {
    const u = convertGridSheet(bound, 'unbound', {});
    expect(() => convertGridSheet(u, 'bound')).toThrow();
    expect(convertGridSheet(u, 'bound', undefined, 'orders').dataSource).toBe(
      'orders',
    );
  });
  it('checks addresses', () => {
    expect(isGridCellInSheet(bound, 'Z100')).toBe(true);
    expect(isGridCellInSheet(bound, 'AA1')).toBe(false);
    expect(isGridCellInSheet(bound, 'A101')).toBe(false);
    expect(isGridCellInSheet(bound, '??')).toBe(false);
  });
});
