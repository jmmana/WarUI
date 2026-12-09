import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { produce, ariaSnapshot } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F14',
  'Grouped Options with Accessible Headers',
  'Groups are exposed with labelled group elements; headers are not options.',
  [
    ['group-by', 'kind'],
    ['text-field', 'name'],
  ],
  {
    options: produce,
    actions: [
      [
        'show()',
        (f) => {
          f.show();
        },
      ],
      ['Inspect ARIA', (f) => ariaSnapshot(f)],
    ],
  },
);
