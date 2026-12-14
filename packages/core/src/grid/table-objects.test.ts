import { describe, expect, it } from 'vitest';
import {
  createTableObject,
  resolveStructuredReference,
  tableStyleCatalog,
} from './table-objects.js';

const make = () =>
  createTableObject({
    name: 'Sales',
    columns: ['Region', 'Amount'],
    rows: [{ Region: 'EU', Amount: 10 }],
    totalRow: true,
    bandedRows: true,
    firstRow: 4,
  });

describe('table objects', () => {
  it('has a catalog with light, medium and dark styles and falls back to a default', () => {
    expect(new Set(tableStyleCatalog.map((s) => s.family))).toEqual(
      new Set(['light', 'medium', 'dark']),
    );
    expect(make().style).toBe('medium-1');
    expect(
      createTableObject({ name: 'T', columns: [], style: 'dark-2' }).style,
    ).toBe('dark-2');
  });
  it('grows only with the row right below', () => {
    const t = make();
    expect(t.growWith(7, { Region: 'US', Amount: 5 })).toBe(false);
    expect(t.growWith(5, { Region: 'US', Amount: 5 })).toBe(true);
    expect(t.total('Amount')).toBe(15);
    expect(t.rowBand(1)).toBe(1);
  });
  it('resolves structured references', () => {
    const t = make();
    expect(resolveStructuredReference('Sales[Amount]', [t])).toEqual([10]);
    expect(resolveStructuredReference('Sales[#Headers]', [t])).toEqual([
      'Region',
      'Amount',
    ]);
    expect(resolveStructuredReference('Sales[Nope]', [t])).toBeUndefined();
    expect(resolveStructuredReference('Other[Amount]', [t])).toBeUndefined();
  });
});
