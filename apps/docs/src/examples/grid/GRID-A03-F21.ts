import {
  createAsyncTransactions,
  createRowTransactions,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createAsyncTransactions,
  createGrid,
  createRowTransactions,
  defineWarGrid,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

function createPeople(count = 500, firstId = 0) {
  const names = [
    'Ada Abbott',
    'Bruno Castillo',
    'Carmen Moreno',
    'Diego Pinto',
    'Elena Tanaka',
    'Farid Okafor',
  ];
  const companies = [
    'Acme Labs',
    'Brightwave',
    'Cobalt Systems',
    'Dunmore',
    'Evergreen Co',
  ];
  return Array.from({ length: count }, (_, i) => i + firstId).map((id) => ({
    id,
    name: names[id % names.length]!,
    age: 20 + ((id * 7) % 41),
    gender: id % 2 ? 'male' : 'female',
    company: companies[(id * 3) % companies.length]!,
    registered: \`20\${10 + (id % 16)}-0\${1 + (id % 9)}-1\${id % 10}\`,
    email: \`person\${id}@example.com\`,
    phone: \`+1 555 \${String(1000 + id)}\`,
    address: \`\${100 + id} Harbor Street\`,
    balance: ((id * 7919) % 400000) / 100,
    active: id % 3 !== 0,
  }));
}
const peopleColumns: ColumnDef<any>[] = [
  'id',
  'name',
  'age',
  'gender',
  'company',
  'registered',
  'email',
  'phone',
  'address',
  'balance',
  'active',
].map((id) => ({
  id,
  field: id,
  header: id[0]!.toUpperCase() + id.slice(1),
  width: id === 'address' || id === 'email' ? 240 : 130,
}));
const createPeopleGrid = (count = 500, options: Record<string, unknown> = {}) =>
  createGrid<any>({
    getRowId: (row) => String(row.id),
    defaultColDef: { sortable: true },
    rows: createPeople(count),
    columns: peopleColumns,
    ...options,
  });
const panel = target.appendChild(document.createElement('div'));
const addLog = (label = 'Event log', _title?: string) => {
  const list = panel.appendChild(document.createElement('ol'));
  list.setAttribute('aria-label', label);
  return {
    element: list,
    add: (message: string) =>
      (list.appendChild(document.createElement('li')).textContent = message),
    clear: () => list.replaceChildren(),
    get size() {
      return list.children.length;
    },
  };
};
const toolbar = target.appendChild(document.createElement('div'));
const addButton = (
  label: string,
  run: () => void,
  _options?: { primary?: boolean; pressed?: boolean },
) => {
  const element = toolbar.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
  return element;
};
const grid = createPeopleGrid(200);
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.grid = grid;
warGrid.selectionMode = 'multiple';
warGrid.label = 'People';
target.append(warGrid, panel);
const log = addLog('Transaction results');
const queue = createAsyncTransactions({
  transactions: createRowTransactions(grid, { getRowId: (row) => row.id }),
  getRowId: (row) => row.id,
  asyncTransactionWaitMillis: 1000,
  onBatchApplied: (result) =>
    log.add(\`batch applied: \${result.update.length} updated\`),
});
let next = 0;
addButton('Queue 5 updates', () => {
  for (let i = 0; i < 5; i += 1) {
    const row = grid.getVisibleRows()[next++ % 200];
    if (row)
      queue.applyTransactionAsync(
        { update: [{ ...row, age: row.age + 1 }] },
        (r) => log.add(\`transaction: \${r.update.length} row\`),
      );
  }
});
addButton('Flush now', () => queue.flushAsyncTransactions());
grid.onDispose(() => queue.dispose());
`;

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
  sources: gridSources(snippet),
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
