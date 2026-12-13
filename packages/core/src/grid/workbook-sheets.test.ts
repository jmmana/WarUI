import { describe, expect, it } from 'vitest';
import { createGridWorkbook } from './workbook-sheets.js';

describe('workbook sheets', () => {
  it('manages sheets', () => {
    const w = createGridWorkbook([{ id: 'a', name: 'Sales' }]);
    w.addSheet({ id: 'b', name: 'Costs' });
    w.moveSheet('b', 0);
    expect(w.sheets.map((s) => s.id)).toEqual(['b', 'a']);
    w.activateSheet('b');
    w.removeSheet('b');
    expect(w.activeSheet).toBe('a');
    expect(() => w.removeSheet('a')).toThrow();
  });
  it('names stay unique', () => {
    const w = createGridWorkbook([{ id: 'a', name: 'Sales' }]);
    expect(() => w.addSheet({ id: 'b', name: 'sales' })).toThrow();
    w.renameSheet('a', 'SALES');
    expect(w.sheets[0]?.name).toBe('SALES');
  });
});
