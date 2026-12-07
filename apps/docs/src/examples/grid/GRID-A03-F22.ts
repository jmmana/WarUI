import {
  bindRowDataSource,
  createGrid,
  createOverlay,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Quote {
  id: string;
  price: number;
}

const source = `const binding = bindRowDataSource(grid, {
  getRowId: (r) => r.id,
  source: store, // any object with subscribe(observer) returning an unsubscribe
  errorOverlay,
  onSourceError: (e) => console.error(e),
});
binding.setSource(otherStore); // unsubscribes the previous one`;

export default {
  featureId: 'GRID-A03-F22',
  title: 'Observable data source binding',
  description:
    'Bind any observable-like source that emits snapshots, transactions, loading and error emissions.',
  expectedBehavior:
    'Snapshots are applied as deltas, transactions directly, loading shows the overlay and errors the error overlay. Swapping the source unsubscribes the old one.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'bindRowDataSource',
      description: 'Subscribes a grid to a duck-typed observable.',
    },
    {
      kind: 'Event',
      name: 'onSourceError',
      description: 'Receives error emissions, stream errors and timeouts.',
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
    const grid = createGrid<Quote>({
      batching: 'sync',
      development: false,
      rows: [],
      columns: [
        { id: 'id', field: 'id', header: 'Id', width: 140 },
        { id: 'price', field: 'price', header: 'Price', width: 120 },
      ],
      getRowId: (r) => r.id,
      defaultColDef: { sortable: true },
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Quotes',
      height: 240,
      selection: 'none',
      editable: [],
    });
    const overlay = createOverlay(grid, { loadingDelayMs: 0 });
    const alert = doc.createElement('p');
    alert.setAttribute('role', 'alert');
    alert.setAttribute('aria-label', 'Error overlay');
    demo.box('Error banner').append(alert);
    const errorOverlay = {
      showErrorOverlay: (e?: unknown) => {
        alert.textContent = e instanceof Error ? e.message : 'Error';
      },
      dismiss: () => {
        alert.textContent = '';
      },
    };
    const info = demo.output('Source status', '', 'Source');
    const err = demo.output('Source error', '', 'Source error');
    const type = demo.select(
      'Emission type',
      ['snapshot', 'transaction', 'loading'].map((v) => [v, v] as const),
      () => undefined,
      'transaction',
    );
    const swap = demo.toggle('Use source B', false, () => undefined);
    let seq = 0;
    const makeSource = (name: string) => {
      const observers = new Set<(e: unknown) => void>();
      return {
        name,
        emit: (e: unknown) => observers.forEach((o) => o(e)),
        subscribe(o: (e: never) => void) {
          observers.add(o as (e: unknown) => void);
          return () => {
            observers.delete(o as (e: unknown) => void);
          };
        },
      };
    };
    const a = makeSource('A');
    const b = makeSource('B');
    let current = a;
    let state = 'idle';
    const render = () => {
      info.value = `Source ${current.name}: ${state}, ${grid.getState().rows.length} rows`;
    };
    const binding = bindRowDataSource(grid, {
      getRowId: (r) => r.id,
      source: a,
      overlay,
      errorOverlay,
      onSourceError: () => {
        err.value = 'Source error shown';
      },
      onStateChanged: (s) => {
        state = s;
        render();
      },
      onTransactionApplied: render,
      onSnapshotApplied: render,
    });
    render();
    const emit = () => {
      seq += 1;
      err.value = '';
      const t = type.value;
      const wantB = swap.checked;
      if (wantB !== (current === b)) {
        current = wantB ? b : a;
        grid.setRows([]);
        binding.setSource(current);
      }
      if (t === 'snapshot')
        current.emit({
          type: 'snapshot',
          rows: Array.from({ length: 3 }, (_, i) => ({
            id: `${current.name}${i}`,
            price: seq * 10 + i,
          })),
        });
      else if (t === 'loading') current.emit({ type: 'loading' });
      else
        current.emit({
          type: 'transaction',
          transaction: { add: [{ id: `${current.name}-t${seq}`, price: seq }] },
        });
      render();
    };
    demo.button('Emit', emit);
    demo.button('Emit an error', () =>
      current.emit({ type: 'error', error: new Error('Stream failed') }),
    );
    demo.button('Complete the stream', () => binding.setSource(undefined));
  },
} satisfies Example;
