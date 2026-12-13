import { describe, expect, it } from 'vitest';
import { createSheetRegistry, parseSheetRef } from './formula-cross-sheet.js';

describe('cross-sheet references', () => {
  it('parses quoted and plain names', () => {
    expect(parseSheetRef('Data!B2')).toEqual({ sheet: 'Data', cell: 'B2' });
    expect(parseSheetRef("'My Sheet'!B2")).toEqual({
      sheet: 'My Sheet',
      cell: 'B2',
    });
    expect(parseSheetRef('B2')).toEqual({ cell: 'B2' });
  });
  it('looks up, renames and removes', () => {
    const r = createSheetRegistry({ Data: { A1: 5 }, Main: { A1: 1 } });
    expect(r.get('Data!A1', 'Main')).toBe(5);
    expect(r.get('A1', 'Main')).toBe(1);
    expect(r.rename('Data', 'My Data', ['=Data!A1+1'])).toEqual([
      "='My Data'!A1+1",
    ]);
    expect(r.get("'My Data'!A1", 'Main')).toBe(5);
    r.remove('My Data');
    expect(r.get("'My Data'!A1", 'Main')).toBe('#REF!');
  });
});
