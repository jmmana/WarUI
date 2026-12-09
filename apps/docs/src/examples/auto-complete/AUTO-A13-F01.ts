import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F01',
  'Virtual Scrolling for 100,000 Options',
  '100,000 options render as a small window of rows; scroll the list and watch the range in the log.',
  [['virtual-scroll', true]],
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
