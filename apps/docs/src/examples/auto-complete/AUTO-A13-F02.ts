import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F02',
  'Configurable Overscan Buffer',
  'overscan sets how many extra rows are rendered above and below the visible ones (here 20).',
  [
    ['virtual-scroll', true],
    ['overscan', '20'],
  ],
  {
    options: bigList,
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
