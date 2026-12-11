import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F08',
  'Must-match-option rule',
  'must-match flags typed text that is not an option.',
  [
    ['must-match', true],
    ['error-timing', 'input'],
  ],
  {
    actions: [['Errors', (f) => f.errors]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
