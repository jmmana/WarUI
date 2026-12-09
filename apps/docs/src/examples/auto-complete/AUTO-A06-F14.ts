import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { produce } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A06-F14',
  'Keyboard navigation across groups',
  'Arrow keys move through the options of all groups and skip the group headings.',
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
    ],
  },
);
