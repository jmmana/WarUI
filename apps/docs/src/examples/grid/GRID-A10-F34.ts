import { mountGridDemo } from './_demo/index.js';
import { getGridAvailableValues } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, getGridAvailableValues } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [{ country: 'ES', city: 'Madrid' }, { country: 'ES', city: 'Sevilla' }, { country: 'FR', city: 'Paris' }];\n    const pairs: [string, string][] = [\n      ['Cities, no filter', getGridAvailableValues(rows, 'city', {}).join(', ')],\n      ['Cities, country = ES', getGridAvailableValues(rows, 'city', { country: ['ES'] }).join(', ')],\n      ['Countries, own filter ignored', getGridAvailableValues(rows, 'country', { country: ['ES'] }).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Cascading distinct values\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F34',
  title: 'Cascading distinct values',
  description:
    'A value list only offers values that exist under the other filters.',
  expectedBehavior: 'Choosing a country narrows the city list.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getGridAvailableValues',
      description:
        'Distinct values of a column given the filters on the other columns (cascading value lists).',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { country: 'ES', city: 'Madrid' },
      { country: 'ES', city: 'Sevilla' },
      { country: 'FR', city: 'Paris' },
    ];
    const pairs: [string, string][] = [
      [
        'Cities, no filter',
        getGridAvailableValues(rows, 'city', {}).join(', '),
      ],
      [
        'Cities, country = ES',
        getGridAvailableValues(rows, 'city', { country: ['ES'] }).join(', '),
      ],
      [
        'Countries, own filter ignored',
        getGridAvailableValues(rows, 'country', { country: ['ES'] }).join(', '),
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
      label: 'Cascading distinct values',
    });
    void demo;
  },
} satisfies Example;
