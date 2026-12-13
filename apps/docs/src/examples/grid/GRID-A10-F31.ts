import { mountGridDemo } from './_demo/index.js';
import { getGridFilterValue } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, getGridFilterValue } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const row = { price: 12.5, customerName: 'Ada' };\n    const pairs: [string, string][] = [\n      ['Raw', String(getGridFilterValue(row, 'price', 'raw'))],\n      ['Display', String(getGridFilterValue(row, 'price', 'display', { format: (v) => `$${String(v)}` }))],\n      ['Related', String(getGridFilterValue(row, 'price', 'related', { relatedField: 'customerName' }))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Filter by raw, display or related value\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F31',
  title: 'Filter by raw, display or related value',
  description:
    'Filters can compare the stored value, the shown text or a related field.',
  expectedBehavior: 'Each source yields a different comparison value.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getGridFilterValue',
      description:
        'Selects the value a filter compares: the raw cell, its formatted text or a related field.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const row = { price: 12.5, customerName: 'Ada' };
    const pairs: [string, string][] = [
      ['Raw', String(getGridFilterValue(row, 'price', 'raw'))],
      [
        'Display',
        String(
          getGridFilterValue(row, 'price', 'display', {
            format: (v) => `$${String(v)}`,
          }),
        ),
      ],
      [
        'Related',
        String(
          getGridFilterValue(row, 'price', 'related', {
            relatedField: 'customerName',
          }),
        ),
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
      label: 'Filter by raw, display or related value',
    });
    void demo;
  },
} satisfies Example;
