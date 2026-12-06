import type { Example } from '../../lib/examples.js';
import type { GridWorkerResponse } from '../../lib/grid-demo.js';
import { createPeopleGrid, mountGridDemo, type Person } from './_demo/index.js';

const source = `import { createGrid } from '@warlockcode/warui-core';

const grid = createGrid({
  columns: [{ id: 'name', field: 'name' }],
  rows: [{ name: 'Ada Abbott' }],
});
const rows = grid.getVisibleRows();
const count = grid.getRowCount();
grid.dispose();`;

export default {
  featureId: 'GRID-A01-F01',
  title: 'Headless grid instance',
  description:
    'Call createGrid with rows and columns in the main thread or a Web Worker.',
  expectedBehavior:
    'Both environments return the same rows and count. After disposal, API calls raise GridDisposedError.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGrid',
      description: 'Creates a headless instance from rows and columns.',
      type: '(options: GridOptions<TRow>) => GridApi<TRow>',
    },
    {
      kind: 'Method',
      name: 'getVisibleRows',
      description: 'Returns all visible rows in input order.',
      type: '() => readonly TRow[]',
    },
    {
      kind: 'Method',
      name: 'getRowCount',
      description: 'Counts input rows.',
      type: '() => number',
    },
    {
      kind: 'Method',
      name: 'dispose',
      description: 'Releases state. Further API calls throw GridDisposedError.',
      type: '() => void',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    let grid = createPeopleGrid(50);
    const demo = mountGridDemo<Person>(target, { grid });
    const environment = demo.select(
      'Environment',
      [
        ['main', 'Main thread'],
        ['worker', 'Web Worker'],
      ],
      () => undefined,
    );
    const count = demo.input(
      'Row count',
      { type: 'range', min: '10', max: '10000', value: '50' },
      (value) => (countValue.value = value),
    );
    const countValue = demo.root.ownerDocument.createElement('output');
    countValue.value = count.value;
    count.after(countValue);
    const status = demo.output('Grid status', '', 'Headless grid output');
    const json = demo.code('First rows (JSON)');

    let worker: Worker | undefined;
    const clear = () => {
      worker?.terminate();
      worker = undefined;
      json.textContent = '';
    };
    const show = (instance: typeof grid, rows: readonly Person[]) => {
      grid = instance;
      demo.setGrid(instance);
      status.value = `${instance.getRowCount()} rows`;
      json.textContent = JSON.stringify(rows.slice(0, 3), null, 2);
    };
    const create = () => {
      clear();
      if (!grid.isDisposed()) grid.dispose();
      const total = count.valueAsNumber;
      if (environment.value === 'worker') {
        status.value = 'Starting worker';
        const next = new Worker(
          new URL('../../lib/grid-demo.worker.ts', import.meta.url),
          { type: 'module' },
        );
        worker = next;
        next.addEventListener(
          'message',
          (event: MessageEvent<GridWorkerResponse>) => {
            if (worker !== next) return;
            if (event.data.type === 'rows') {
              // The worker owns the grid; the page shows the rows it returned.
              show(
                createPeopleGrid(0, { rows: event.data.rows }),
                event.data.rows,
              );
              status.value = `${event.data.count} rows`;
            } else {
              const message = event.data.message;
              clear();
              grid.dispose();
              status.value = message;
            }
          },
        );
        next.addEventListener('error', () => {
          if (worker !== next) return;
          clear();
          status.value = 'Unable to load the grid worker';
        });
        next.postMessage({ type: 'create', count: total });
      } else {
        const instance = createPeopleGrid(total);
        show(instance, instance.getVisibleRows());
      }
    };
    demo.button('Create instance', create, { primary: true });
    demo.button('Dispose instance', () => {
      if (worker) {
        worker.postMessage({ type: 'dispose' });
        return;
      }
      clear();
      grid.dispose();
      try {
        grid.getRowCount();
        status.value = 'Grid disposed';
      } catch (error) {
        status.value = error instanceof Error ? error.name : 'Grid disposed';
      }
    });
    status.value = `${grid.getRowCount()} rows`;
    json.textContent = JSON.stringify(
      grid.getVisibleRows().slice(0, 3),
      null,
      2,
    );
  },
} satisfies Example;
