import type { Example } from '../../lib/examples.js';
import {
  action,
  productGrid,
  type GridWorkerResponse,
  type Product,
} from '../../lib/grid-demo.js';

const source = `import { createGrid } from '@warlockcode/warui-core';

const grid = createGrid({
  columns: [{ id: 'name', field: 'name' }],
  rows: [{ name: 'Product 1' }],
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
    const doc = target.ownerDocument;
    const environment = doc.createElement('select');
    environment.add(new Option('Main thread', 'main'));
    environment.add(new Option('Web Worker', 'worker'));
    const mode = doc.createElement('label');
    mode.append('Environment ', environment);
    const count = doc.createElement('input');
    count.type = 'range';
    count.min = '10';
    count.max = '10000';
    count.value = '50';
    const size = doc.createElement('label');
    size.append('Row count ', count);

    const result = doc.createElement('section');
    result.setAttribute('aria-label', 'Headless grid output');
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Grid status');
    const json = doc.createElement('pre');
    result.append(status, json);

    let grid: ReturnType<typeof productGrid> | undefined;
    let worker: Worker | undefined;
    const clear = () => {
      grid?.dispose();
      grid = undefined;
      worker?.terminate();
      worker = undefined;
      json.textContent = '';
    };
    const show = (total: number, rows: readonly Product[]) => {
      status.value = `${total} rows`;
      json.textContent = JSON.stringify(rows, null, 2);
    };
    const create = () => {
      clear();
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
              show(event.data.count, event.data.rows);
            } else {
              const message = event.data.message;
              clear();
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
        grid = productGrid(total);
        show(grid.getRowCount(), grid.getVisibleRows());
      }
    };
    target.append(
      mode,
      size,
      action(doc, 'Create instance', create),
      action(doc, 'Dispose instance', () => {
        if (worker) {
          worker.postMessage({ type: 'dispose' });
          return;
        }
        const previous = grid;
        clear();
        if (previous) {
          try {
            previous.getRowCount();
          } catch (error) {
            status.value =
              error instanceof Error ? error.name : 'Grid disposed';
            return;
          }
        }
        status.value = 'Grid disposed';
      }),
      result,
    );
    create();
  },
} satisfies Example;
