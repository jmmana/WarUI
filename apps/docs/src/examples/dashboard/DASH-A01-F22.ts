import {
  createLayoutEngine,
  reflowStrategies,
  type ColumnsChange,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { baseLayout, demoColumns, miniMap } from '../../lib/layout-demo.js';

const source = `const engine = createLayoutEngine({ columns: 12, layout, reflowStrategy: 'scale' });
engine.on('columnsChange', ({ from, to, strategy }) => log(from, to, strategy));
engine.apply({ type: 'setColumns', columns: 6 });
engine.getLayout(); // x and w multiplied by 6 / 12, rounded, w >= 1`;

export default {
  featureId: 'DASH-A01-F22',
  title: 'Runtime column count change with reflow strategy',
  description:
    'A 12-column layout with eight items is mapped onto a new column count with a selectable strategy.',
  expectedBehavior:
    "'scale' multiplies x and w by new/old (rounded, with w at least 1). 'clamp' applies normalization only. 'flow' re-places items in (y, x) order using auto-placement. The mini-maps show the mapping.",
  status: 'experimental',
  controls: [
    {
      name: 'columns',
      label: 'Columns',
      type: 'select',
      default: '6',
      options: [4, 6, 8, 12, 16, 24].map((n) => ({
        value: String(n),
        label: String(n),
      })),
    },
    {
      name: 'reflowStrategy',
      label: 'Reflow strategy',
      type: 'select',
      default: 'scale',
      options: reflowStrategies.map((s) => ({ value: s, label: s })),
    },
  ],
  api: [
    { kind: 'Option', name: 'columns', type: 'number', description: 'Column count of the grid.' },
    {
      kind: 'Option',
      name: 'reflowStrategy',
      type: "'scale' | 'clamp' | 'flow'",
      description: 'How items are mapped when the column count changes. Default scale.',
    },
    {
      kind: 'Event',
      name: 'columnsChange',
      type: '{ from, to, strategy }',
      description: 'Fires after the layout was reflowed to a new column count.',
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
    const to = Number(values.columns);
    const strategy =
      reflowStrategies.find((s) => s === values.reflowStrategy) ?? 'scale';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const output = doc.createElement('div');

    const draw = () => {
      const engine = createLayoutEngine({
        columns: demoColumns,
        layout: baseLayout,
        reflowStrategy: strategy,
      });
      let change: ColumnsChange | undefined;
      engine.on('columnsChange', (c) => {
        change = c;
      });
      engine.apply({ type: 'setColumns', columns: to });
      const after = engine.getLayout();
      status.textContent = change
        ? `columnsChange ${JSON.stringify(change)}`
        : 'columnsChange did not fire: same column count';
      const list = doc.createElement('ul');
      list.setAttribute('aria-label', 'Mapping');
      const rect = (i: { x: number; y: number; w: number; h: number }) =>
        `(x ${i.x}, y ${i.y}, ${i.w}x${i.h})`;
      for (const before of baseLayout) {
        const next = after.find((i) => i.id === before.id);
        const li = doc.createElement('li');
        li.textContent = `${before.id}: ${rect(before)} -> ${next ? rect(next) : 'missing'}`;
        list.append(li);
      }
      output.replaceChildren(
        miniMap(doc, baseLayout, demoColumns, `Before (${demoColumns} columns)`),
        miniMap(doc, after, to, `After (${to} columns, ${strategy})`),
        list,
      );
    };

    target.append(action(doc, 'Reset', draw), status, output);
    draw();
  },
} satisfies Example;