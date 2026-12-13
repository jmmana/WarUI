import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

const skus = Array.from({ length: 50000 }, (_, i) => ({
  name: `SKU ${i + 1}`,
  brand: `Brand ${Math.floor(i / 100) + 1}`,
}));

export default warAutocompleteExample(
  'AUTO-A06-F27',
  'Virtualized grouped lists',
  'virtual-scroll now works with group-by: headers and options share one window (50,000 SKUs).',
  [['virtual-scroll', true]],
  {
    setup: (f) => {
      f.options = skus;
      f.textField = 'name';
      f.groupBy = 'brand';
    },
    actions: [
      [
        'show()',
        (f) => {
          f.show();
        },
      ],
    ],
  },
);
