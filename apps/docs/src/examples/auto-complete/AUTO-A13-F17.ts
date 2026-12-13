import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

const skus = Array.from({ length: 50000 }, (_, i) => ({
  name: `SKU ${i + 1}`,
  brand: `Brand ${Math.floor(i / 100) + 1}`,
}));

export default warAutocompleteExample(
  'AUTO-A13-F17',
  'Virtualized groups with sticky headers',
  'The current group header stays pinned while a virtualized grouped list scrolls.',
  [['virtual-scroll', true]],
  {
    setup: (f) => {
      f.options = skus;
      f.textField = 'name';
      f.groupBy = 'brand';
      f.stickyGroupHeaders = true;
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
