import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F04',
  'Keyboard Navigation Into Unrendered Options',
  'The arrow keys can move past the rendered rows; the list scrolls to keep the active option visible.',
  [
    ['virtual-scroll', true],
    ['auto-highlight', true],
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
