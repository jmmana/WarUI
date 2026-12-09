import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A02-F23',
  'Data refresh and change detection',
  'Assigning a new options array updates the list immediately, also while it is open.',
  [],
  {
    actions: [
      [
        'Swap to Nordic',
        (f) => {
          f.options = ['Denmark', 'Finland', 'Iceland', 'Norway', 'Sweden'];
        },
      ],
      [
        'Swap to default',
        (f) => {
          f.options = countries;
        },
      ],
    ],
  },
);
