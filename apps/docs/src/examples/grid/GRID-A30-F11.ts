import { mountGridDemo } from './_demo/index.js';
import { getGridTester } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, getGridTester } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const t = getGridTester({ rows: [{ id: '1', name: 'Zed' }, { id: '2', name: 'Amy' }], getKey: (r) => String(r.id) });\n    t.sortBy('name');\n    const order = t.getVisibleRows().join(',');\n    t.editCell('1', 'name', 'Bob');\n    const pairs: [string, string][] = [\n      ['Order after sort', order],\n      ['Cell after edit', String(t.getCell('1', 'name'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Grid test API\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F11',
  title: 'Grid test API',
  description: 'Consumers query cells, sort and edit through a tester.',
  expectedBehavior: 'Sorting reorders rows and edits are readable back.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getGridTester',
      description: 'Consumer-facing test API over a headless row model.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const t = getGridTester({
      rows: [
        { id: '1', name: 'Zed' },
        { id: '2', name: 'Amy' },
      ],
      getKey: (r) => String(r.id),
    });
    t.sortBy('name');
    const order = t.getVisibleRows().join(',');
    t.editCell('1', 'name', 'Bob');
    const pairs: [string, string][] = [
      ['Order after sort', order],
      ['Cell after edit', String(t.getCell('1', 'name'))],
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
      label: 'Grid test API',
    });
    void demo;
  },
} satisfies Example;
