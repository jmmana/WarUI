import { describe, expect, it } from 'vitest';
import { readZip } from './zip-read.js';
import {
  buildSampleWorkbook,
  exportXlsx,
  inspectWorkbook,
} from './xlsx-roundtrip.js';

const sheetXml = (bytes: Uint8Array) =>
  new TextDecoder().decode(
    readZip(bytes).get('xl/worksheets/sheet1.xml')!.read(),
  );

describe('GRID-A20-F40 Excel round trip', () => {
  it('detects the features the workbook uses', () => {
    expect(inspectWorkbook(buildSampleWorkbook())).toEqual([
      'formulas',
      'styles',
      'numberFormats',
      'merges',
      'frozenPanes',
      'dataValidation',
    ]);
  });
  it('keeps style, number format, merges, panes and validation when a cell is edited', () => {
    const { bytes, roundTripReport } = exportXlsx(buildSampleWorkbook(), {
      B2: 9.75,
    });
    const xml = sheetXml(bytes);
    expect(xml).toContain('<c r="B2" s="1"><v>9.75</v></c>');
    expect(xml).toContain('<mergeCell ref="D1:E1"/>');
    expect(xml).toContain('state="frozen"');
    expect(xml).toContain('<dataValidation type="whole"');
    expect(inspectWorkbook(bytes)).toEqual(
      inspectWorkbook(buildSampleWorkbook()),
    );
    expect(roundTripReport.kept).toContain('merges');
    expect(roundTripReport.keptUnchanged).toEqual(['xl/charts/chart1.xml']);
  });
  it('reports replaced formulas, dropped features and inserts new cells in order', () => {
    const { bytes, roundTripReport } = exportXlsx(
      buildSampleWorkbook(),
      { B3: 1, C2: 'x', A5: true },
      {
        preserve: [
          'styles',
          'numberFormats',
          'formulas',
          'frozenPanes',
          'dataValidation',
        ],
      },
    );
    expect(roundTripReport.formulasReplaced).toEqual(['B3']);
    expect(roundTripReport.dropped).toEqual(['merges']);
    const xml = sheetXml(bytes);
    expect(xml).not.toContain('mergeCell');
    expect(xml.indexOf('r="B2"')).toBeLessThan(xml.indexOf('r="C2"'));
    expect(xml).toContain('<row r="5"><c r="A5" t="b"><v>1</v></c></row>');
  });
});
