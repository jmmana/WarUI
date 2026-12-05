import {
  createGrid,
  createRowDelta,
  type DeltaMode,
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
const status = (doc: Document, label: string) => {
  const p = make(doc, 'p', '', label);
  p.setAttribute('role', 'status');
  return p;
};
const btn = (doc: Document, label: string, run: () => void) => {
  const b = make(doc, 'button', label);
  b.type = 'button';
  b.addEventListener('click', run);
  return b;
};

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
    const doc = target.ownerDocument;
    const base: Quote[] = Array.from({ length: 500 }, (_, i) => ({
      id: `q${i + 1}`,
      price: 100,
    }));
    const grid = createGrid<Quote>({
      batching: 'sync',
      development: false,
      rows: base,
      columns: [{ id: 'price', field: 'price' }],
      getRowId: (r) => r.id,
    });
    const mode = (): DeltaMode =>
      values['mode'] === 'reference' || values['mode'] === 'custom'
        ? values['mode']
        : 'deep';
    const summary = status(doc, 'Delta summary');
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
      summary.textContent = `Added ${s.added.length}, updated ${s.updated.length}, removed ${s.removed.length}, unchanged ${s.unchanged}`;
    };
    let timer: ReturnType<typeof setInterval> | undefined;
    const poll = doc.createElement('input');
    poll.type = 'checkbox';
    poll.setAttribute('aria-label', 'Polling');
    poll.addEventListener('change', () => {
      if (timer) clearInterval(timer);
      timer = poll.checked ? setInterval(apply, 2000) : undefined;
    });
    target.append(btn(doc, 'Apply snapshot', apply), poll, summary);
  },
} satisfies Example;
