import {
  bindRowDataSource,
  createGrid,
  createOverlay,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Quote {
  id: string;
  price: number;
}

const make = <K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  text = '',
  label?: string,
) => {
  const el = doc.createElement(tag);
  if (text) el.textContent = text;
  if (label) el.setAttribute('aria-label', label);
  return el;
};
const btn = (doc: Document, label: string, run: () => void) => {
  const b = make(doc, 'button', label);
  b.type = 'button';
  b.addEventListener('click', run);
  return b;
};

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
  controls: [
    {
      name: 'type',
      label: 'Emission type',
      type: 'select',
      default: 'transaction',
      options: [
        { value: 'snapshot', label: 'snapshot' },
        { value: 'transaction', label: 'transaction' },
        { value: 'loading', label: 'loading' },
      ],
    },
    { name: 'swap', label: 'Use source B', type: 'checkbox', default: false },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const grid = createGrid<Quote>({
      batching: 'sync',
      development: false,
      rows: [],
      columns: [{ id: 'price', field: 'price' }],
      getRowId: (r) => r.id,
    });
    const overlay = createOverlay(grid, { loadingDelayMs: 0 });
    const alert = make(doc, 'p', '', 'Error overlay');
    alert.setAttribute('role', 'alert');
    const errorOverlay = {
      showErrorOverlay: (e?: unknown) => {
        alert.textContent = e instanceof Error ? e.message : 'Error';
      },
      dismiss: () => {
        alert.textContent = '';
      },
    };
    const info = make(doc, 'p', '', 'Source status');
    info.setAttribute('role', 'status');
    const err = make(doc, 'p', '', 'Source error');
    err.setAttribute('role', 'status');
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
      info.textContent = `Source ${current.name}: ${state}, ${grid.getState().rows.length} rows`;
    };
    const binding = bindRowDataSource(grid, {
      getRowId: (r) => r.id,
      source: a,
      overlay,
      errorOverlay,
      onSourceError: () => {
        err.textContent = 'Source error shown';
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
      err.textContent = '';
      const t = String(values['type']);
      const wantB = values['swap'] === true;
      if (wantB !== (current === b)) {
        current = wantB ? b : a;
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
    target.append(
      btn(doc, 'Emit', emit),
      btn(doc, 'Emit an error', () =>
        current.emit({ type: 'error', error: new Error('Stream failed') }),
      ),
      btn(doc, 'Complete the stream', () => binding.setSource(undefined)),
      info,
      err,
      alert,
    );
  },
} satisfies Example;
