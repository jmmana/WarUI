import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

const people = Array.from({ length: 20000 }, (_, i) => ({
  name: `Employee ${i + 1}`,
  lines: (i % 3) + 1,
}));

export default warAutocompleteExample(
  'AUTO-A13-F05',
  'Variable row heights with estimated size',
  'Rows use estimatedOptionHeight until getOptionHeight sizes them, so the scrollbar stays accurate.',
  [['virtual-scroll', true]],
  {
    setup: (f) => {
      f.options = people;
      f.textField = 'name';
      f.estimatedOptionHeight = 44;
      f.getOptionHeight = (item) => 24 + 18 * (item as { lines: number }).lines;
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
