import {
  createGrid,
  createRowDelta,
  type DeltaMode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Quote {
  id: string;
  price: number;
}

const source = `const delta = createRowDelta(grid, { getRowId: (r) => r.id, deltaMode: 'deep' });
const summary = delta.applySnapshot(await fetchAll());
console.log(summary.added.length, summary.updated.length, summary.removed.length);`;

export default {
  featureId: 'GRID-A03-F20',
  title: 'Delta application from full snapshots',
  description:
    'Full snapshots are diffed by row id and applied as minimal updates.',
  expectedBehavior:
    'Each snapshot yields a computed delta and only changed rows update. Deep mode treats structurally identical new objects as unchanged.',
  controls: [
    {
      name: 'mode',
      label: 'deltaMode',
      type: 'select',
      default: 'deep',
      options: [
        { value: 'reference', label: 'reference' },
        { value: 'deep', label: 'deep' },
        { value: 'custom', label: 'custom (id and price)' },
      ],
    },
    {
      name: 'rate',
      label: 'Change rate (%)',
      type: 'number',
      default: 5,
      min: 0,
      max: 100,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'applySnapshot',
      description: 'Diffs and applies a full snapshot in one render.',
    },
    {
      kind: 'Property',
      name: 'deltaMode',
      description: 'reference, deep or custom comparison.',
    },
    {
      kind: 'Property',
      name: 'rowEquals',
      description: 'Custom equality for deltaMode custom.',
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
    const base: Quote[] = Array.from({ length: 500 }, (_, i) => ({
      id: `q${i + 1}`,
      price: 100,
    }));
    const grid = createGrid<Quote>({
      batching: 'sync',
      development: false,
      rows: base,
      columns: [
        { id: 'id', field: 'id', header: 'Symbol', width: 140 },
        { id: 'price', field: 'price', header: 'Price', width: 140 },
      ],
      getRowId: (r) => r.id,
      defaultColDef: { sortable: true },
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Quotes',
      selection: 'none',
      editable: [],
      height: 300,
    });
    const mode = (): DeltaMode =>
      values['mode'] === 'reference' || values['mode'] === 'custom'
        ? values['mode']
        : 'deep';
    const summary = demo.output('Delta summary', '', 'Delta summary');
    let tick = 0;
    const snapshot = () => {
      tick += 1;
      const rate = Number(values['rate']) / 100;
      return grid
        .getState()
        .rows.map((r, i) =>
          (i * 7 + tick) % 100 < rate * 100
            ? { ...r, price: r.price + 1 }
            : { ...r },
        );
    };
    const apply = () => {
      const delta = createRowDelta(grid, {
        getRowId: (r) => r.id,
        deltaMode: mode(),
        rowEquals: (a, b) => a.id === b.id && a.price === b.price,
        onWarning: () => undefined,
      });
      const s = delta.applySnapshot(snapshot());
      summary.value = `Added ${s.added.length}, updated ${s.updated.length}, removed ${s.removed.length}, unchanged ${s.unchanged}`;
    };
    let timer: ReturnType<typeof setInterval> | undefined;
    demo.button('Apply snapshot', apply);
    const poll = demo.toggle('Polling', false, (on) => {
      if (timer) clearInterval(timer);
      timer = on ? setInterval(apply, 2000) : undefined;
    });
    poll.setAttribute('aria-label', 'Polling');
  },
} satisfies Example;
