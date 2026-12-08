import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "const { filters, demo } = mountFilterDemo(target);\nfor (const [label, op] of [['Blank products', 'blank'], ['Not blank', 'notBlank']])\n  demo.button(label!, () => filters.setColumn('product', { field: 'product', type: 'text', op: op! }));\ndemo.button('Clear', () => filters.clear());";

export default {
  featureId: 'GRID-A10-F05',
  title: 'Blank and not-blank operators',
  description:
    "Adds the operators blank and notBlank to the text, number, date and set filters. Neither operator takes a value input. 'Blank' is precisely defined so that users can reliably find missing data.",
  expectedBehavior:
    'Blank lists rows without a product; Not blank lists the rest.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'op',
      description: 'blank and notBlank take no value.',
    },
    {
      kind: 'Method',
      name: 'isBlankValue',
      description: 'null, undefined, NaN or spaces.',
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
    for (const [label, op] of [
      ['Blank products', 'blank'],
      ['Not blank', 'notBlank'],
    ])
      demo.button(label!, () =>
        filters.setColumn('product', {
          field: 'product',
          type: 'text',
          op: op!,
        }),
      );
    demo.button('Clear', () => filters.clear());
  },
} satisfies Example;
