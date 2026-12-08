import { matchCondition } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "const { filters, demo } = mountFilterDemo(target);\nconst ops = ['blank', 'notBlank', 'equals', 'notEqual', 'contains', 'notContains'];\ndemo.code('Operator on blank values').textContent = ops\n  .map((op) => `${op.padEnd(12)} ${[null, undefined, NaN, ''].map((value) => matchCondition(value, { field: 'x', type: 'text', op, value: 'a' })).join(' ')}`)\n  .join('\\n');\ndemo.select('Filter product by', ops.map((op) => [op, op] as const), (op) => filters.setColumn('product', { field: 'product', type: 'text', op, value: 'a' }));";

export default {
  featureId: 'GRID-A10-F13',
  title: 'Defined null and missing-value semantics',
  description:
    "Documents and demonstrates how every operator treats null, undefined, NaN, empty strings and missing fields. Each operator's behaviour is configurable through a single nullHandling policy. Predictable null handling prevents silent data loss in filtered views.",
  expectedBehavior:
    'The table shows how each operator treats null, undefined, NaN and empty text.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'matchCondition',
      description: 'The documented rule for every operator.',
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
    const ops = [
      'blank',
      'notBlank',
      'equals',
      'notEqual',
      'contains',
      'notContains',
    ];
    demo.code('Operator on blank values').textContent = ops
      .map(
        (op) =>
          `${op.padEnd(12)} ${[null, undefined, NaN, ''].map((value) => matchCondition(value, { field: 'x', type: 'text', op, value: 'a' })).join(' ')}`,
      )
      .join('\n');
    demo.select(
      'Filter product by',
      ops.map((op) => [op, op] as const),
      (op) =>
        filters.setColumn('product', {
          field: 'product',
          type: 'text',
          op,
          value: 'a',
        }),
    );
  },
} satisfies Example;
