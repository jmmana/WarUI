import { mountGridDemo } from './_demo/index.js';
import { createComposedSelection } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createComposedSelection } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst range = { r1: 0, c1: 0, r2: 1, c2: 1 };\nconst both = createComposedSelection();\nboth.select('row', 'ada');\nboth.select('column', 'price');\nboth.select('range', range);\nconst exclusive = createComposedSelection({ selectionComposition: 'exclusive' });\nexclusive.select('row', 'ada');\nexclusive.select('range', range);\nconst count = (s: ReturnType<typeof both.snapshot>) => s.rows.length + ' rows, ' + s.columns.length + ' columns, ' + s.ranges.length + ' ranges';\nconst pairs: [string, string][] = [\n  ['Coexist', count(both.snapshot())],\n  ['Coexist after clearing ranges', count(both.clear('range'))],\n  ['Exclusive', count(exclusive.snapshot())],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Selection composition across axes\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A11-F30',
  title: 'Selection composition across axes',
  description:
    'A policy decides whether row, column and cell range selections coexist or replace one another.',
  expectedBehavior:
    'Coexist keeps all kinds, exclusive clears the others, and clearing ranges leaves rows and columns intact.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createComposedSelection',
      description:
        'Creates a selection with per-axis modes and a composition policy.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const range = { r1: 0, c1: 0, r2: 1, c2: 1 };
    const both = createComposedSelection();
    both.select('row', 'ada');
    both.select('column', 'price');
    both.select('range', range);
    const exclusive = createComposedSelection({
      selectionComposition: 'exclusive',
    });
    exclusive.select('row', 'ada');
    exclusive.select('range', range);
    const count = (s: ReturnType<typeof both.snapshot>) =>
      s.rows.length +
      ' rows, ' +
      s.columns.length +
      ' columns, ' +
      s.ranges.length +
      ' ranges';
    const pairs: [string, string][] = [
      ['Coexist', count(both.snapshot())],
      ['Coexist after clearing ranges', count(both.clear('range'))],
      ['Exclusive', count(exclusive.snapshot())],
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
      label: 'Selection composition across axes',
    });
    void demo;
  },
} satisfies Example;
