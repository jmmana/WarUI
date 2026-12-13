import { mountGridDemo } from './_demo/index.js';
import { exportLocalizedCsv, copyCellText } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, exportLocalizedCsv, copyCellText } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const columns = [\n      { id: 'name', header: 'Name' },\n      { id: 'price', header: 'Price' },\n    ];\n    const rows = [{ name: 'Widget', price: 1234.5 }];\n    const de = exportLocalizedCsv(columns, rows, { locale: 'de-DE', bom: true });\n    const en = exportLocalizedCsv(columns, rows, { locale: 'en-US' });\n    const pairs: [string, string][] = [\n      ['de-DE row', de.split('\\\\r\\\\n')[1] ?? ''],\n      ['en-US row', en.split('\\\\r\\\\n')[1] ?? ''],\n      ['Copy formatted de-DE', copyCellText(1234.5, 'formatted', 'de-DE')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Localized export and clipboard\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F20',
  title: 'Localized export and clipboard',
  description:
    'CSV export and copy use the locale delimiter, decimal mark, optional BOM and translated headers, or raw values.',
  expectedBehavior:
    'German output uses a semicolon and decimal comma while English keeps commas and points.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'exportLocalizedCsv',
      description:
        'Builds CSV text for a locale with delimiter, decimal mark, BOM and header options.',
    },
    {
      kind: 'Function',
      name: 'copyCellText',
      description: 'Returns clipboard text as raw or locale-formatted.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const columns = [
      { id: 'name', header: 'Name' },
      { id: 'price', header: 'Price' },
    ];
    const rows = [{ name: 'Widget', price: 1234.5 }];
    const de = exportLocalizedCsv(columns, rows, {
      locale: 'de-DE',
      bom: true,
    });
    const en = exportLocalizedCsv(columns, rows, { locale: 'en-US' });
    const pairs: [string, string][] = [
      ['de-DE row', de.split('\r\n')[1] ?? ''],
      ['en-US row', en.split('\r\n')[1] ?? ''],
      ['Copy formatted de-DE', copyCellText(1234.5, 'formatted', 'de-DE')],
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
      label: 'Localized export and clipboard',
    });
    void demo;
  },
} satisfies Example;
