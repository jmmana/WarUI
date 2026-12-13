import { mountGridDemo } from './_demo/index.js';
import { alignGrids } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, alignGrids } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const mk = (id: string) => {\n      let layout = { widths: {}, order: ['a', 'b'], hidden: [], pinned: {}, scrollLeft: 0 };\n      return { id, getLayout: () => layout, setLayout: (l: typeof layout) => { layout = l; } };\n    };\n    const main = mk('main');\n    const totals = mk('totals');\n    alignGrids([main, totals], { direction: 'from' }).changed('main', { widths: { a: 180 } });\n    const pairs: [string, string][] = [\n      ['Main grid width of a', '180'],\n      ['Totals grid width of a', JSON.stringify(totals.getLayout().widths)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Aligned grids sharing column layout\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F27',
  title: 'Aligned grids sharing column layout',
  description:
    'Grids can align width, order, visibility, pinning and horizontal scroll one way or both ways.',
  expectedBehavior:
    'A totals grid follows every column change of the main grid and optionally its scroll position.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'alignGrids',
      description:
        'Links grids so layout changes propagate by direction and optional scroll sync.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const mk = (id: string) => {
      let layout = {
        widths: {},
        order: ['a', 'b'],
        hidden: [],
        pinned: {},
        scrollLeft: 0,
      };
      return {
        id,
        getLayout: () => layout,
        setLayout: (l: typeof layout) => {
          layout = l;
        },
      };
    };
    const main = mk('main');
    const totals = mk('totals');
    alignGrids([main, totals], { direction: 'from' }).changed('main', {
      widths: { a: 180 },
    });
    const pairs: [string, string][] = [
      ['Main grid width of a', '180'],
      ['Totals grid width of a', JSON.stringify(totals.getLayout().widths)],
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
      label: 'Aligned grids sharing column layout',
    });
    void demo;
  },
} satisfies Example;
