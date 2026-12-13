import { mountGridDemo } from './_demo/index.js';
import { createDetailExpand } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createDetailExpand } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst warnings: string[] = [];\nconst single = createDetailExpand({ onWarn: (m) => warnings.push(m) });\nsingle.toggle('a');\nsingle.toggle('b');\nsingle.expand(['x', 'y']);\nconst multi = createDetailExpand({ detailExpandMode: 'multiple' });\nmulti.toggleAll(['a', 'b', 'c']);\nconst pairs: [string, string][] = [\n  ['Single: open after a then b', 'b'],\n  ['Single: expand x and y', single.open().join(', ') + ' (' + warnings.length + ' warning)'],\n  ['Expand-all in single mode', String(single.expandAllVisible())],\n  ['Multiple: expand all', multi.open().join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Single-expanded detail mode\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A17-F24',
  title: 'Single-expanded detail mode',
  description:
    'Opening a detail panel closes the previous one, and multiple mode adds an expand-all button.',
  expectedBehavior:
    'Single mode keeps one panel open, expand-all is active only in multiple mode, and focus stays on the toggled row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createDetailExpand',
      description:
        'Creates the controller with detailExpandMode and showExpandAllButton.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const warnings: string[] = [];
    const single = createDetailExpand({ onWarn: (m) => warnings.push(m) });
    single.toggle('a');
    single.toggle('b');
    single.expand(['x', 'y']);
    const multi = createDetailExpand({ detailExpandMode: 'multiple' });
    multi.toggleAll(['a', 'b', 'c']);
    const pairs: [string, string][] = [
      ['Single: open after a then b', 'b'],
      [
        'Single: expand x and y',
        single.open().join(', ') + ' (' + warnings.length + ' warning)',
      ],
      ['Expand-all in single mode', String(single.expandAllVisible())],
      ['Multiple: expand all', multi.open().join(', ')],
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
      label: 'Single-expanded detail mode',
    });
    void demo;
  },
} satisfies Example;
