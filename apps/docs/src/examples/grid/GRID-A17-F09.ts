import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountTreeDemo } from './_demo/tree-demo.js';\n\n    const { kit, demo } = mountTreeDemo(target, {\n      tree: {\n        columns: [\n          { id: 'name', header: 'Name' },\n          { id: 'owner', header: 'Owner', aggFunc: (_values, rows) => `${new Set(rows.map((r) => r.owner)).size} owners` },\n          { id: 'size', header: 'Size', aggFunc: 'sum' },\n        ],\n      },\n    });\n    const total = demo.output('Grand total', String(kit.getGrandTotal().size));\n    demo.button('Add 10 to first person', () => {\n      const row = kit.getRow('d0t0p0')!;\n      kit.applyTransaction({ update: [{ ...row, size: row.size + 10 }] });\n      total.value = String(kit.getGrandTotal().size);\n    });";

export default {
  featureId: 'GRID-A17-F09',
  title: 'Tree aggregation',
  description:
    'Computes aggregate values such as sum, average, min, max, count or a custom function for parent rows from their descendants. Values recompute when data is edited or filtered. Aggregates can be shown in the parent row and in an optional grand-total footer.',
  expectedBehavior:
    "Parents show the sum of their people's sizes and the average from the underlying values. Raise a value and only its ancestors change.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'aggFunc (per column)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'customAggFuncs',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'aggregateOnlyFiltered',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'aggregateLeavesOnly',
      description: 'Specified surface; shown here with the headless kit.',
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
    const { kit, demo } = mountTreeDemo(target, {
      tree: {
        columns: [
          { id: 'name', header: 'Name' },
          {
            id: 'owner',
            header: 'Owner',
            aggFunc: (_values, rows) =>
              `${new Set(rows.map((r) => r.owner)).size} owners`,
          },
          { id: 'size', header: 'Size', aggFunc: 'sum' },
        ],
      },
    });
    const total = demo.output('Grand total', String(kit.getGrandTotal().size));
    demo.button('Add 10 to first person', () => {
      const row = kit.getRow('d0t0p0')!;
      kit.applyTransaction({ update: [{ ...row, size: row.size + 10 }] });
      total.value = String(kit.getGrandTotal().size);
    });
  },
} satisfies Example;
