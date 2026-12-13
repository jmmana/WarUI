import { mountGridDemo } from './_demo/index.js';
import {
  gridCsvField,
  gridFlattenHeader,
  gridExportPivotCsv,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridCsvField, gridFlattenHeader, gridExportPivotCsv } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst headers = [['2024', 'Q1'], ['2024', 'Q2']];\nconst rows = [{ label: 'North, Peru', cells: [1.5, 2] }, { label: 'Total', total: true, cells: [1.5, 2] }];\nconst raw = gridExportPivotCsv(headers, rows, { format: 'csv', valueMode: 'raw', headerFlattenSeparator: ' - ' });\nconst formatted = gridExportPivotCsv(headers, rows, { format: 'csv', includeTotals: false });\n    const pairs: [string, string][] = [\n      ['Raw CSV', raw.trim().split('\\r\\n').join(' | ')],\n      ['Formatted, no totals', formatted.trim().split('\\r\\n').join(' | ')],\n      ['Quoting', gridCsvField('say \"hi\", ok')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pivot Export (CSV and XLSX)\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F20',
  title: 'Pivot Export (CSV and XLSX)',
  description:
    'Pivot results export to RFC 4180 CSV with flattened headers, raw or formatted values and optional totals, client-side only.',
  expectedBehavior:
    'Quoted labels, flattened headers and raw numbers appear in the output.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridCsvField',
      description: 'RFC 4180 field quoting.',
    },
    {
      kind: 'Function',
      name: 'gridFlattenHeader',
      description:
        'Flattens a multi-level header path with the configured separator.',
    },
    {
      kind: 'Function',
      name: 'gridExportPivotCsv',
      description:
        'Exports totals equal to on-screen totals; raw mode exports unformatted numbers, formatted uses the formatter. Runs fully client-side.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const headers = [
      ['2024', 'Q1'],
      ['2024', 'Q2'],
    ];
    const rows = [
      { label: 'North, Peru', cells: [1.5, 2] },
      { label: 'Total', total: true, cells: [1.5, 2] },
    ];
    const raw = gridExportPivotCsv(headers, rows, {
      format: 'csv',
      valueMode: 'raw',
      headerFlattenSeparator: ' - ',
    });
    const formatted = gridExportPivotCsv(headers, rows, {
      format: 'csv',
      includeTotals: false,
    });
    const pairs: [string, string][] = [
      ['Raw CSV', raw.trim().split('\r\n').join(' | ')],
      ['Formatted, no totals', formatted.trim().split('\r\n').join(' | ')],
      ['Quoting', gridCsvField('say "hi", ok')],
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
      label: 'Pivot Export (CSV and XLSX)',
    });
    void demo;
  },
} satisfies Example;
