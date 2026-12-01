import { createLayoutEngine, layoutHash } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import {
  baseLayout,
  demoColumns,
  miniMap,
  mulberry32,
  randomOperation,
  shuffled,
} from '../../lib/layout-demo.js';

const source = `const a = createLayoutEngine({ columns: 12, layout });
const b = createLayoutEngine({ columns: 12, layout: shuffle(layout) });
for (const op of operations) { a.apply(op); b.apply(op); }
layoutHash(a.getLayout()) === layoutHash(b.getLayout()); // true
resolveLayout(layout, { columns: 12 }); // sorted by (y, x, id)`;

export default {
  featureId: 'DASH-A01-F23',
  title: 'Deterministic layout resolution contract',
  description:
    'Two grid instances fed the same random operation stream, with their layout hashes displayed.',
  expectedBehavior:
    'Both instances show identical layouts and identical hashes after every operation. Shuffling the input array order does not change the result, because sorting uses (y, x, id).',
  status: 'experimental',
  controls: [
    { name: 'seed', label: 'Random seed', type: 'number', default: 1 },
    {
      name: 'shuffle',
      label: 'Shuffle input array order',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'resolveLayout',
      type: '(layout, options) => items',
      description: 'Pure, integer-only resolution. Does not mutate its input.',
    },
    {
      kind: 'Function',
      name: 'layoutHash',
      type: '(layout) => string',
      description: 'Canonical 16 hex digit hash, independent of input order.',
    },
    {
      kind: 'Constant',
      name: 'engineVersion',
      type: 'string',
      description: 'Changes whenever resolution semantics change.',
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
    const seed = Math.trunc(Number(values.seed)) || 0;
    const rng = mulberry32(seed);
    const a = createLayoutEngine({ columns: demoColumns, layout: baseLayout });
    const b = createLayoutEngine({
      columns: demoColumns,
      layout:
        values.shuffle === true
          ? shuffled(baseLayout, mulberry32(seed + 1))
          : baseLayout,
    });
    let count = 0;
    let diverged = false;
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const hashes = doc.createElement('p');
    const maps = doc.createElement('div');

    const draw = () => {
      const left = a.getLayout();
      const right = b.getLayout();
      hashes.textContent = `Hash A ${layoutHash(left)} | Hash B ${layoutHash(right)}`;
      status.textContent = diverged
        ? 'Layouts diverged'
        : `Layouts identical after ${count} operations`;
      maps.replaceChildren(
        miniMap(doc, left, demoColumns, 'Instance A'),
        miniMap(doc, right, demoColumns, 'Instance B (input order may differ)'),
      );
    };

    target.append(
      action(doc, 'Run 100 random operations', () => {
        for (let i = 0; i < 100; i++) {
          const op = randomOperation(rng, a);
          a.apply(op);
          b.apply(op);
          count += 1;
          if (layoutHash(a.getLayout()) !== layoutHash(b.getLayout()))
            diverged = true;
        }
        draw();
      }),
      status,
      hashes,
      maps,
    );
    draw();
  },
} satisfies Example;