import { mountGridDemo } from './_demo/index.js';
import { createGridFinder } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridFinder } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const f = createGridFinder([{ a: 'foo', b: 'bar' }, { a: 'xfoo', b: 'foo' }, { a: 'z', b: 'z' }], ['a', 'b']);\n    const count = f.findInGrid('foo');\n    f.nextMatch();\n    const pairs: [string, string][] = [\n      ['Matches', String(count)],\n      ['Active after next', JSON.stringify(f.active)],\n      ['Rows still visible', String(f.visibleRowCount)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Find without changing visibility\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F38',
  title: 'Find without changing visibility',
  description:
    'Find highlights matches and cycles through them while every row stays visible.',
  expectedBehavior: 'Next and previous wrap around.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridFinder',
      description:
        'Find without filtering: collects matches over all cells and cycles through them.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const f = createGridFinder(
      [
        { a: 'foo', b: 'bar' },
        { a: 'xfoo', b: 'foo' },
        { a: 'z', b: 'z' },
      ],
      ['a', 'b'],
    );
    const count = f.findInGrid('foo');
    f.nextMatch();
    const pairs: [string, string][] = [
      ['Matches', String(count)],
      ['Active after next', JSON.stringify(f.active)],
      ['Rows still visible', String(f.visibleRowCount)],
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
      label: 'Find without changing visibility',
    });
    void demo;
  },
} satisfies Example;
