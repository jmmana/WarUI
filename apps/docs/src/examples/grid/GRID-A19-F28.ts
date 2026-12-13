import { mountGridDemo } from './_demo/index.js';
import { createSparseOrder } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createSparseOrder } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst order = createSparseOrder(['a', 'b', 'c', 'd'].map((id, i) => ({ id, order: (i + 1) * 1000 })));\nconst moved = order.move(['d'], 'b');\nconst tight = createSparseOrder([{ id: 'a', order: 10 }, { id: 'b', order: 11 }, { id: 'c', order: 12 }], { rowOrderGap: 10 });\nconst rebalanced = tight.move(['c'], 'b');\nconst pairs: [string, string][] = [\n  ['Move d before b', moved.length + ' record changed: ' + moved.map((r) => r.id + '=' + r.order).join(', ')],\n  ['Visual order', order.rows().map((r) => r.id).join(', ')],\n  ['Move into a closed gap', rebalanced.length + ' records rebalanced'],\n  ['Order after rebalancing', tight.rows().map((r) => r.id + '=' + r.order).join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Sparse-index row ordering persistence\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F28',
  title: 'Sparse-index row ordering persistence',
  description:
    'Row order is a numeric field with gaps; a drag changes one record, and a small window is rebalanced when gaps run out.',
  expectedBehavior:
    'A normal move changes exactly one record to a value between its neighbours, and rebalancing keeps the order and reports changed rows.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createSparseOrder',
      description: 'Creates the order store with move and rebalanceOrder.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const order = createSparseOrder(
      ['a', 'b', 'c', 'd'].map((id, i) => ({ id, order: (i + 1) * 1000 })),
    );
    const moved = order.move(['d'], 'b');
    const tight = createSparseOrder(
      [
        { id: 'a', order: 10 },
        { id: 'b', order: 11 },
        { id: 'c', order: 12 },
      ],
      { rowOrderGap: 10 },
    );
    const rebalanced = tight.move(['c'], 'b');
    const pairs: [string, string][] = [
      [
        'Move d before b',
        moved.length +
          ' record changed: ' +
          moved.map((r) => r.id + '=' + r.order).join(', '),
      ],
      [
        'Visual order',
        order
          .rows()
          .map((r) => r.id)
          .join(', '),
      ],
      ['Move into a closed gap', rebalanced.length + ' records rebalanced'],
      [
        'Order after rebalancing',
        tight
          .rows()
          .map((r) => r.id + '=' + r.order)
          .join(', '),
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
      label: 'Sparse-index row ordering persistence',
    });
    void demo;
  },
} satisfies Example;
