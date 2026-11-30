import { createGrid, type GridBatching } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action, productColumns } from '../../lib/grid-demo.js';
import { stateHash } from '../../lib/grid-hash.js';

const source = `api.batch(() => {
  api.setPipeline({ filterText: { columnId: 'name', text: 'product' } });
  api.setSort([{ columnId: 'price', direction: 'desc' }]);
});
api.flush();`;
const rows = Array.from({ length: 40 }, (_, i) => ({
  id: i + 1,
  name: `Product ${i + 1}`,
  price: i + 5,
  stock: i % 5,
}));

export default {
  featureId: 'GRID-A01-F12',
  title: 'Deterministic update batching',
  description:
    'Compare automatic microtask batching, explicit batches, and synchronous commits.',
  expectedBehavior:
    'One batch yields one render and one commit announcement. Replaying its commands reproduces the state hash.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'batch',
      description:
        'Combines synchronous nested changes and rolls back on failure.',
    },
    {
      kind: 'Method',
      name: 'flush',
      description: 'Commits queued changes outside an active explicit batch.',
    },
    {
      kind: 'Event',
      name: 'batch:committed',
      description:
        'Reports the version, mode and number of changed operations after other events.',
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
    const doc = target.ownerDocument;
    const mode = doc.createElement('select');
    for (const [name, value] of [
      ['Auto microtask', 'microtask'],
      ['Explicit batch', 'explicit'],
      ['Synchronous', 'sync'],
    ] as const)
      mode.add(new Option(name, value));
    const choice = doc.createElement('label');
    choice.append('Batch mode ', mode);
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Commit meter');
    const replay = doc.createElement('output');
    replay.setAttribute('aria-label', 'Replay hash result');
    const log = doc.createElement('ol');
    log.setAttribute('aria-label', 'Recent commits');
    const table = doc.createElement('p');

    const newGrid = () =>
      createGrid({
        rows,
        columns: productColumns,
        getRowId: (row) => row.id,
        commandLog: { maxBatches: 5000 },
        batching: (mode.value === 'microtask'
          ? 'microtask'
          : 'sync') satisfies GridBatching,
      });
    let grid = newGrid();
    let renders = 0;
    let commits = 0;
    const bind = () => {
      log.replaceChildren();
      renders = commits = 0;
      status.value = '0 commits, 0 renders';
      table.textContent = `Visible products: ${grid
        .getVisibleRows()
        .map((row) => row.id)
        .join(', ')}`;
      grid.subscribe(
        (state) => state.version,
        () => {
          renders++;
          table.textContent = `Visible products: ${grid
            .getVisibleRows()
            .map((row) => row.id)
            .join(', ')}`;
        },
      );
      grid.on('batch:committed', (info) => {
        commits++;
        status.value = `${commits} commits, ${renders} renders`;
        const line = doc.createElement('li');
        line.textContent = `Version ${info.version}: ${info.operations} operations`;
        log.append(line);
        if (log.children.length > 8) log.firstElementChild?.remove();
      });
    };
    const run = (work: () => void) => {
      replay.value = '';
      if (mode.value === 'explicit') grid.batch(work);
      else work();
    };
    mode.addEventListener('change', () => {
      grid.dispose();
      grid = newGrid();
      bind();
    });
    target.append(
      choice,
      action(doc, 'Apply filter, sort and page', () =>
        run(() => {
          const filterText = { columnId: 'name', text: 'product 1' };
          grid.setPipeline({ filterText });
          grid.setSort([{ columnId: 'price', direction: 'desc' }]);
          grid.setPipeline({ filterText, pageSize: 5 });
        }),
      ),
      action(doc, 'Run 1,000 random updates', () =>
        run(() => {
          let seed = 24;
          for (let index = 0; index < 1000; index++) {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            grid.setColumnWidth('name', 100 + (seed % 200));
          }
        }),
      ),
      action(doc, 'Replay last sequence', () => {
        grid.flush();
        const next = newGrid();
        next.replay(grid.getCommandLog());
        const current = stateHash(grid.getState());
        const repeated = stateHash(next.getState());
        replay.value =
          current === repeated
            ? `Matching state hash: ${current}`
            : 'State hash mismatch';
        next.dispose();
      }),
      status,
      replay,
      table,
      log,
    );
    bind();
  },
} satisfies Example;
