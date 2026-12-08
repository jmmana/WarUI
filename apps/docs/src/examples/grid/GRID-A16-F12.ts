import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    const { kit, demo } = mountGroupingDemo(target, { grouping: { groupBy: ['region'], grandTotal: 'bottom', grandTotalLabel: 'Grand total', defaultExpanded: false } });\n    const out = demo.code('getGrandTotal()');\n    const show = () => (out.textContent = JSON.stringify(kit.getGrandTotal()));\n    demo.input('Rep contains', { type: 'search' }, (text) => {\n      kit.setFilter(text ? (row) => row.rep.toLowerCase().includes(text.toLowerCase()) : undefined);\n      show();\n    });\n    demo.toggle('Group by region', true, (on) => kit.setGroupBy(on ? ['region'] : []));\n    show();";

export default {
  featureId: 'GRID-A16-F12',
  title: 'Grand total row',
  description:
    "A single total row aggregates all rows that pass the active filters, using each column's aggregator. It can render inline at the end of the data or be hidden.",
  expectedBehavior:
    'A grand total row closes the grid and follows the filter; it works with or without grouping.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.grouping.grandTotal (none | top | bottom)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.grandTotalLabel',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'api.getGrandTotal',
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
    const { kit, demo } = mountGroupingDemo(target, {
      grouping: {
        groupBy: ['region'],
        grandTotal: 'bottom',
        grandTotalLabel: 'Grand total',
        defaultExpanded: false,
      },
    });
    const out = demo.code('getGrandTotal()');
    const show = () => (out.textContent = JSON.stringify(kit.getGrandTotal()));
    demo.input('Rep contains', { type: 'search' }, (text) => {
      kit.setFilter(
        text
          ? (row) => row.rep.toLowerCase().includes(text.toLowerCase())
          : undefined,
      );
      show();
    });
    demo.toggle('Group by region', true, (on) =>
      kit.setGroupBy(on ? ['region'] : []),
    );
    show();
  },
} satisfies Example;
