import { mountGridDemo } from './_demo/index.js';
import { createSolidGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createSolidGrid } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const g = createSolidGrid({ price: 10, sort: 'name' });\n    let priceCalls = 0; let sortCalls = 0;\n    g.useGridSlice('price', () => { priceCalls++; });\n    g.useGridSlice('sort', () => { sortCalls++; });\n    g.set('price', 11); g.set('price', 12);\n    const before = g.roots;\n    g.dispose();\n    const pairs: [string, string][] = [\n      ['Price subscriber calls', String(priceCalls)],\n      ['Sort subscriber calls', String(sortCalls)],\n      ['Reactive roots', String(before)],\n      ['Roots after unmount', String(g.roots)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Solid adapter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F40',
  title: 'Solid adapter',
  description: 'Slices notify only their own subscribers.',
  expectedBehavior: 'A price update leaves the sort subscriber at zero calls.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createSolidGrid',
      description:
        'Fine-grained slices: updating one slice does not notify subscribers of another; roots dispose on unmount.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const g = createSolidGrid({ price: 10, sort: 'name' });
    let priceCalls = 0;
    let sortCalls = 0;
    g.useGridSlice('price', () => {
      priceCalls++;
    });
    g.useGridSlice('sort', () => {
      sortCalls++;
    });
    g.set('price', 11);
    g.set('price', 12);
    const before = g.roots;
    g.dispose();
    const pairs: [string, string][] = [
      ['Price subscriber calls', String(priceCalls)],
      ['Sort subscriber calls', String(sortCalls)],
      ['Reactive roots', String(before)],
      ['Roots after unmount', String(g.roots)],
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
      label: 'Solid adapter',
    });
    void demo;
  },
} satisfies Example;
