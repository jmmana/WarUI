import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F12',
  'Escape Revert Ladder',
  'Escape removes the completion first, then closes the list, then reverts.',
  [
    ['autofill', 'inline'],
    ['escape-behavior', 'revert'],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
