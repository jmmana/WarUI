import { mountGridDemo } from './_demo/index.js';
import { filterGridByCells } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, filterGridByCells } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const cells = [{ column: 'city', value: 'Madrid' }, { column: 'city', value: 'Paris' }, { column: 'tier', value: 'A' }];\n    const pairs: [string, string][] = [\n      ['Replace', JSON.stringify(filterGridByCells(cells))],\n      ['Add Rome', JSON.stringify(filterGridByCells([{ column: 'city', value: 'Rome' }], 'add', { city: ['Madrid'] }))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Filter from selected cells\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F43',
  title: 'Filter from selected cells',
  description:
    'Selected cells become a filter: values per column combine with in-lists.',
  expectedBehavior:
    'Adding extends the current filter and replacing starts fresh.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'filterGridByCells',
      description:
        'Builds a filter model from selected cells: one column gives an in-list, several columns combine with AND.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cells = [
      { column: 'city', value: 'Madrid' },
      { column: 'city', value: 'Paris' },
      { column: 'tier', value: 'A' },
    ];
    const pairs: [string, string][] = [
      ['Replace', JSON.stringify(filterGridByCells(cells))],
      [
        'Add Rome',
        JSON.stringify(
          filterGridByCells([{ column: 'city', value: 'Rome' }], 'add', {
            city: ['Madrid'],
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
      label: 'Filter from selected cells',
    });
    void demo;
  },
} satisfies Example;
