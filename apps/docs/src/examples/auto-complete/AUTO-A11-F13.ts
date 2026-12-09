import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { people, ariaSnapshot } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F13',
  'Disabled Options',
  'A disabled option has aria-disabled and is skipped by the arrow keys.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['disabled-field', 'locked'],
  ],
  {
    options: people,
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
