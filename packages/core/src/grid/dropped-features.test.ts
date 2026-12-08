import { describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  buildDroppedReport,
  droppedFromExportWarnings,
  DroppedFeaturesError,
  scanXlsxDropped,
} from './dropped-features.js';
import { zipStore } from './zip-store.js';

const workbook = (files: Record<string, string>) =>
  zipStore({
    'xl/workbook.xml':
      '<workbook><sheets><sheet name="Sales" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':
      '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml': '<worksheet><sheetData/></worksheet>',
    ...files,
  });

describe('dropped features', () => {
  it('lists unsupported parts with sheet location and reason', () => {
    const found = scanXlsxDropped(
      workbook({
        'xl/charts/chart1.xml': '<c/>',
        'xl/pivotTables/pivotTable1.xml': '<p/>',
        'xl/vbaProject.bin': 'x',
        'xl/worksheets/sheet1.xml':
          '<worksheet><conditionalFormatting/></worksheet>',
        'xl/weird/thing.xml': '<w/>',
      }),
    );
    expect(found.map((f) => f.feature).sort()).toEqual([
      'chart',
      'conditional formatting',
      'macro',
      'pivot table',
      'unknown part',
    ]);
    expect(found.find((f) => f.feature === 'conditional formatting')).toMatchObject({
      location: 'Sales',
    });
    expect(found.every((f) => f.reason.length > 0)).toBe(true);
  });

  it('returns an empty list when nothing is dropped', () => {
    expect(scanXlsxDropped(workbook({}))).toEqual([]);
    const report = buildDroppedReport('import', [], { warn: false });
    expect(report).toMatchObject({ total: 0, summary: 'Nothing was dropped.' });
  });

  it('warns once per item, or per type for very many items', () => {
    const warn = vi.fn();
    const item = { feature: 'chart', location: 'a', reason: 'r' };
    buildDroppedReport('import', [item, item], { warn });
    expect(warn).toHaveBeenCalledTimes(2);
    warn.mockClear();
    const many = Array.from({ length: 30 }, (_, i) => ({ ...item, location: `c${i}` }));
    const report = buildDroppedReport('import', many, { warn });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(report.groups).toMatchObject([{ feature: 'chart', count: 30 }]);
  });

  it('failOnDrop aborts and the grid event still reports', () => {
    const grid = createGrid({ rows: [{ id: 1 }], columns: [{ id: 'id', field: 'id' }], getRowId: (r) => String(r.id) });
    const seen: number[] = [];
    grid.on('featuresDropped', (event) => seen.push(event.total));
    const items = [{ feature: 'macro', location: 'x', reason: 'r' }];
    expect(() =>
      grid.reportDroppedFeatures('import', items, { failOnDrop: true, warn: false }),
    ).toThrow(DroppedFeaturesError);
    expect(grid.getRowCount()).toBe(1);
    expect(grid.reportDroppedFeatures('export', [], { warn: false }).total).toBe(0);
    expect(seen).toEqual([1, 0]);
  });

  it('maps export warnings', () => {
    expect(
      droppedFromExportWarnings([{ code: 'early-date', columnId: 'born' }, { code: 'mystery' }]),
    ).toMatchObject([{ feature: 'date', location: 'born' }, { feature: 'mystery' }]);
  });
});
