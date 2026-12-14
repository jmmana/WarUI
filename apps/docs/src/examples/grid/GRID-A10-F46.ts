import { mountGridDemo } from './_demo/index.js';
import { orderGridFilterValues } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, orderGridFilterValues } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const values = ['10', '2', '', '1', '2'];\n    const pairs: [string, string][] = [\n      ['Natural', orderGridFilterValues(values, 'natural').map((v) => v || '(blank)').join(', ')],\n      ['Frequency', orderGridFilterValues(values, 'frequency').map((v) => v || '(blank)').join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Value-list ordering\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F46',
  title: 'Value-list ordering',
  description:
    'Filter value lists order naturally, by frequency or with a custom comparator.',
  expectedBehavior: 'Natural order sorts 2 before 10 and blanks go last.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'orderGridFilterValues',
      description:
        'Orders filter value lists: natural (numeric aware), by frequency or a custom comparator; blanks last.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const values = ['10', '2', '', '1', '2'];
    const pairs: [string, string][] = [
      [
        'Natural',
        orderGridFilterValues(values, 'natural')
          .map((v) => v || '(blank)')
          .join(', '),
      ],
      [
        'Frequency',
        orderGridFilterValues(values, 'frequency')
          .map((v) => v || '(blank)')
          .join(', '),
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
      label: 'Value-list ordering',
    });
    void demo;
  },
} satisfies Example;
