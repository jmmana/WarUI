import { mountGridDemo } from './_demo/index.js';
import {
  buildSampleWorkbook,
  exportXlsx,
  inspectWorkbook,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, buildSampleWorkbook, exportXlsx, inspectWorkbook } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst base = buildSampleWorkbook();\nconst full = exportXlsx(base, { B2: 9.75, B3: 1 });\nconst trimmed = exportXlsx(base, { B2: 3 }, { preserve: ['styles', 'numberFormats', 'formulas'] });\nconst pairs: [string, string][] = [\n  ['Features in the template', inspectWorkbook(base).join(', ')],\n  ['Kept after editing', full.roundTripReport.kept.join(', ')],\n  ['Formula replaced by an edit', full.roundTripReport.formulasReplaced.join(', ')],\n  ['Parts kept unchanged', full.roundTripReport.keptUnchanged.join(', ')],\n  ['Dropped with a short preserve list', trimmed.roundTripReport.dropped.join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Excel round-trip of styles and layout\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A20-F40',
  title: 'Excel round-trip of styles and layout',
  description:
    'An existing workbook is edited in place so styles, formats, merges, panes and validation survive, and parts that cannot be kept are reported.',
  expectedBehavior:
    'Edited cells keep their style and number format, the preserve list controls what stays, and the report lists dropped and untouched parts.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'exportXlsx',
      description:
        'Patches cell values of a base workbook and returns the roundTripReport.',
    },
    {
      kind: 'Function',
      name: 'inspectWorkbook',
      description: 'Lists the supported features a workbook uses.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const base = buildSampleWorkbook();
    const full = exportXlsx(base, { B2: 9.75, B3: 1 });
    const trimmed = exportXlsx(
      base,
      { B2: 3 },
      { preserve: ['styles', 'numberFormats', 'formulas'] },
    );
    const pairs: [string, string][] = [
      ['Features in the template', inspectWorkbook(base).join(', ')],
      ['Kept after editing', full.roundTripReport.kept.join(', ')],
      [
        'Formula replaced by an edit',
        full.roundTripReport.formulasReplaced.join(', '),
      ],
      ['Parts kept unchanged', full.roundTripReport.keptUnchanged.join(', ')],
      [
        'Dropped with a short preserve list',
        trimmed.roundTripReport.dropped.join(', '),
      ],
    ];
    const tableRows: Row[] = pairs.map(([input, result], i) => ({
      id: String(i + 1),
      input,
      result,
    }));
    const demo = mountGridDemo<Row>(target, {
      data: tableRows,
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Excel round-trip of styles and layout',
    });
    void demo;
  },
} satisfies Example;
