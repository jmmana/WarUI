import { mountGridDemo } from './_demo/index.js';
import { gridDiffFields, GridInteropBatcher } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridDiffFields, GridInteropBatcher } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst big = new GridInteropBatcher();\nfor (let i = 0; i < 10; i += 1) big.applyTransactionAsync([], [{ key: String(i), changes: gridDiffFields({ price: 1, qty: 1 }, { price: 1 + i, qty: 1 }) }], []);\nconst oneFrame = big.flushFrame();\nconst small = new GridInteropBatcher(300);\nfor (let i = 0; i < 10; i += 1) small.applyTransactionAsync([{ id: i, note: 'x'.repeat(40) }], [], []);\nconst split = small.flushFrame();\n    const pairs: [string, string][] = [\n      ['10 transactions, 1 frame', String(oneFrame.length) + ' message(s), ' + big.stats.bytes + ' bytes'],\n      ['Changed fields only', JSON.stringify(gridDiffFields({ price: 1, qty: 1 }, { price: 5, qty: 1 }))],\n      ['Limit 300 bytes', String(split.length) + ' messages'],\n      ['Order preserved', split.flatMap((m) => (JSON.parse(m) as { seq: number }[]).map((t) => t.seq)).join(',')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Blazor Batched JS Interop\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F18',
  title: 'Blazor Batched JS Interop',
  description:
    'Transactions queue per frame into a single interop message, send only changed fields and split under the message limit.',
  expectedBehavior:
    'Ten transactions become one message, and a small limit splits them while keeping the order.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridDiffFields',
      description: 'Only changed fields are sent for an update.',
    },
    {
      kind: 'Function',
      name: 'GridInteropBatcher',
      description:
        'Batches transactions into at most one message per frame; messages are split under the maximum size; order is preserved.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const big = new GridInteropBatcher();
    for (let i = 0; i < 10; i += 1)
      big.applyTransactionAsync(
        [],
        [
          {
            key: String(i),
            changes: gridDiffFields(
              { price: 1, qty: 1 },
              { price: 1 + i, qty: 1 },
            ),
          },
        ],
        [],
      );
    const oneFrame = big.flushFrame();
    const small = new GridInteropBatcher(300);
    for (let i = 0; i < 10; i += 1)
      small.applyTransactionAsync([{ id: i, note: 'x'.repeat(40) }], [], []);
    const split = small.flushFrame();
    const pairs: [string, string][] = [
      [
        '10 transactions, 1 frame',
        String(oneFrame.length) + ' message(s), ' + big.stats.bytes + ' bytes',
      ],
      [
        'Changed fields only',
        JSON.stringify(
          gridDiffFields({ price: 1, qty: 1 }, { price: 5, qty: 1 }),
        ),
      ],
      ['Limit 300 bytes', String(split.length) + ' messages'],
      [
        'Order preserved',
        split
          .flatMap((m) =>
            (JSON.parse(m) as { seq: number }[]).map((t) => t.seq),
          )
          .join(','),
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
      label: 'Blazor Batched JS Interop',
    });
    void demo;
  },
} satisfies Example;
