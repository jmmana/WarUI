import { mountGridDemo } from './_demo/index.js';
import { createRollingSelection } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createRollingSelection } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rolling = createRollingSelection({ maxSelectedRows: 3, selectionOverflow: 'rolling' });\n['a', 'b', 'c', 'd'].forEach((key) => rolling.select(key));\nconst hits: string[] = [];\nconst strict = createRollingSelection({ maxSelectedRows: 3, onSelectionLimit: (i) => hits.push(i.key) });\n['a', 'b', 'c', 'd'].forEach((key) => strict.select(key));\nconst pairs: [string, string][] = [\n  ['Rolling, after a b c d', rolling.keys().join(', ')],\n  ['Reject, after a b c d', strict.keys().join(', ')],\n  ['Limit events', hits.join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Capped and rolling row selection\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A11-F32',
  title: 'Capped and rolling row selection',
  description:
    'A cap on selected rows either rejects new rows or evicts the oldest eligible one.',
  expectedBehavior:
    'At cap three, the fourth row evicts the oldest in rolling mode; reject mode keeps the keys and reports the limit.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createRollingSelection',
      description:
        'Creates a selection with maxSelectedRows, selectionOverflow and onSelectionLimit.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rolling = createRollingSelection({
      maxSelectedRows: 3,
      selectionOverflow: 'rolling',
    });
    ['a', 'b', 'c', 'd'].forEach((key) => rolling.select(key));
    const hits: string[] = [];
    const strict = createRollingSelection({
      maxSelectedRows: 3,
      onSelectionLimit: (i) => hits.push(i.key),
    });
    ['a', 'b', 'c', 'd'].forEach((key) => strict.select(key));
    const pairs: [string, string][] = [
      ['Rolling, after a b c d', rolling.keys().join(', ')],
      ['Reject, after a b c d', strict.keys().join(', ')],
      ['Limit events', hits.join(', ')],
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
      label: 'Capped and rolling row selection',
    });
    void demo;
  },
} satisfies Example;
