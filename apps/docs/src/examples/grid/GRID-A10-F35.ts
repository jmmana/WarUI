import { mountGridDemo } from './_demo/index.js';
import { createGridFilterLayers } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridFilterLayers } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const f = createGridFilterLayers<number>([(n) => n > 0]);\n    f.setUserFilter((n) => n % 2 === 0);\n    const data = [-2, 1, 2, 3, 4];\n    const withUser = f.apply(data).join(', ');\n    f.suspendUserFilters();\n    const pairs: [string, string][] = [\n      ['Permanent n > 0, user even', withUser],\n      ['User filters suspended', f.apply(data).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Filter layers and suspension\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F35',
  title: 'Filter layers and suspension',
  description:
    'Permanent filters and layers always apply while user filters can be suspended.',
  expectedBehavior: 'Suspending user filters keeps the permanent rule.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridFilterLayers',
      description:
        'Layered filters: permanent filters always apply, appended layers stack and user filters can be suspended.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const f = createGridFilterLayers<number>([(n) => n > 0]);
    f.setUserFilter((n) => n % 2 === 0);
    const data = [-2, 1, 2, 3, 4];
    const withUser = f.apply(data).join(', ');
    f.suspendUserFilters();
    const pairs: [string, string][] = [
      ['Permanent n > 0, user even', withUser],
      ['User filters suspended', f.apply(data).join(', ')],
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
      label: 'Filter layers and suspension',
    });
    void demo;
  },
} satisfies Example;
