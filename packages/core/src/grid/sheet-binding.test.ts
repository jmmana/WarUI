import { describe, expect, it } from 'vitest';
import { columnLabel, createSheet, sheetCoordinates } from './sheet-binding.js';

describe('sheet binding', () => {
  it('column labels progress from Z to AA, rows start at 1', () => {
    const s = sheetCoordinates(3, 703);
    expect(s.columnLabels.slice(24, 28)).toEqual(['Y', 'Z', 'AA', 'AB']);
    expect(s.columnLabels[702]).toBe('AAA');
    expect(s.rowLabel(0)).toBe('1');
    expect(columnLabel(0)).toBe('A');
    expect(s.cellToAddress(11, 26)).toBe('AA12');
  });

  it('resolves AA12 to the matrix entry', () => {
    const data = Array.from({ length: 20 }, (_, r) =>
      Array.from({ length: 30 }, (_, c) => `${r}:${c}`),
    );
    const res = createSheet(data, 30);
    if (!res.ok) throw new Error('bad');
    expect(res.sheet.getAddressValue('AA12')).toEqual({
      ok: true,
      value: '11:26',
    });
    expect(res.sheet.coordinates.addressToCell('aa012')).toEqual({
      ok: true,
      row: 11,
      column: 26,
    });
  });

  it('reports out-of-bounds, invalid and oversized addresses', () => {
    const s = sheetCoordinates(5, 3);
    expect(s.addressToCell('D1')).toMatchObject({
      ok: false,
      code: 'out-of-bounds',
    });
    expect(s.addressToCell('A6')).toMatchObject({
      ok: false,
      code: 'out-of-bounds',
    });
    expect(s.addressToCell('ZZZZZZZZ99')).toMatchObject({
      ok: false,
      code: 'invalid',
    });
    expect(s.addressToCell('A0')).toMatchObject({ ok: false, code: 'invalid' });
    expect(s.addressToCell('12')).toMatchObject({ ok: false, code: 'invalid' });
    expect(sheetCoordinates(0, 0).addressToCell('A1')).toMatchObject({
      code: 'out-of-bounds',
    });
    expect(() => sheetCoordinates(-1, 1)).toThrow();
    expect(() => columnLabel(-1)).toThrow();
  });

  it('propagates matrix shape errors', () => {
    expect(createSheet([[1], [1, 2]], 2).ok).toBe(false);
  });
});
