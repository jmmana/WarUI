import {
  createAsyncTransactions,
  createRowTransactions,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source =
  "const grid = createPeopleGrid(200);\nconst demo = mountGridDemo(target, { grid });\nconst log = demo.log('Transaction results');\nconst queue = createAsyncTransactions({\n  transactions: createRowTransactions(grid, { getRowId: (row) => row.id }),\n  getRowId: (row) => row.id,\n  asyncTransactionWaitMillis: 1000,\n  onBatchApplied: (result) => log.add(`batch applied: ${result.update.length} updated`),\n});\nlet next = 0;\ndemo.button('Queue 5 updates', () => {\n  for (let i = 0; i < 5; i += 1) {\n    const row = grid.getVisibleRows()[next++ % 200];\n    if (row) queue.applyTransactionAsync({ update: [{ ...row, age: row.age + 1 }] }, (r) => log.add(`transaction: ${r.update.length} row`));\n  }\n});\ndemo.button('Flush now', () => queue.flushAsyncTransactions());\ngrid.onDispose(() => queue.dispose());";

export default {
  featureId: 'GRID-A03-F21',
  title: 'Async Batched Transactions',
  description:
    "applyTransactionAsync queues transactions and applies them together after a configurable wait, so high-frequency updates cost one render per batch. Callbacks report each transaction's result, and flush forces immediate application.",
  expectedBehavior:
    'Queued updates apply together after the wait, or immediately on Flush; each callback reports its result.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'applyTransactionAsync',
      description: 'Queues a transaction.',
    },
    {
      kind: 'Method',
      name: 'flushAsyncTransactions',
      description: 'Applies the queue now.',
    },
    {
      kind: 'Option',
      name: 'asyncTransactionWaitMillis',
      description: 'Batch window.',
    },
    {
      kind: 'Event',
      name: 'onBatchApplied',
      description: 'Fires once per applied batch.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const grid = createPeopleGrid(200);
    const demo = mountGridDemo(target, { grid });
    const log = demo.log('Transaction results');
    const queue = createAsyncTransactions({
      transactions: createRowTransactions(grid, { getRowId: (row) => row.id }),
      getRowId: (row) => row.id,
      asyncTransactionWaitMillis: 1000,
      onBatchApplied: (result) =>
        log.add(`batch applied: ${result.update.length} updated`),
    });
    let next = 0;
    demo.button('Queue 5 updates', () => {
      for (let i = 0; i < 5; i += 1) {
        const row = grid.getVisibleRows()[next++ % 200];
        if (row)
          queue.applyTransactionAsync(
            { update: [{ ...row, age: row.age + 1 }] },
            (r) => log.add(`transaction: ${r.update.length} row`),
          );
      }
    });
    demo.button('Flush now', () => queue.flushAsyncTransactions());
    grid.onDispose(() => queue.dispose());
  },
} satisfies Example;
