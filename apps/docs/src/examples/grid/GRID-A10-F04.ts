import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "const { filters, demo } = mountFilterDemo(target);\nlet op = 'after';\nconst apply = () => filters.setColumn('shipped', { field: 'shipped', type: 'date', op, value: from.value, to: to.value });\ndemo.select('Operator', [['after', 'After'], ['before', 'Before'], ['equals', 'Equals'], ['inRange', 'In range']], (value) => {\n  op = value;\n  apply();\n});\nconst from = demo.input('From', { type: 'date', value: '2024-06-01' }, () => apply());\nconst to = demo.input('To', { type: 'date', value: '2024-08-31' }, () => apply());\ndemo.button('Apply', apply);";

export default {
  featureId: 'GRID-A10-F04',
  title: 'Date filter with ranges',
  description:
    'Adds a date filter with the operators equals, before, after and inRange. Values are entered through a locale-aware text input or an accessible date picker. Values are compared at day granularity by default so that time-of-day does not cause surprising misses.',
  expectedBehavior:
    'Choosing an operator and dates keeps only the matching shipping days.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'op',
      description: 'equals, before, after or inRange on type date.',
    },
    {
      kind: 'Method',
      name: 'setColumn',
      description: 'Sets or clears a column filter.',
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
    const { filters, demo } = mountFilterDemo(target);
    let op = 'after';
    const apply = () =>
      filters.setColumn('shipped', {
        field: 'shipped',
        type: 'date',
        op,
        value: from.value,
        to: to.value,
      });
    demo.select(
      'Operator',
      [
        ['after', 'After'],
        ['before', 'Before'],
        ['equals', 'Equals'],
        ['inRange', 'In range'],
      ],
      (value) => {
        op = value;
        apply();
      },
    );
    const from = demo.input('From', { type: 'date', value: '2024-06-01' }, () =>
      apply(),
    );
    const to = demo.input('To', { type: 'date', value: '2024-08-31' }, () =>
      apply(),
    );
    demo.button('Apply', apply);
  },
} satisfies Example;
