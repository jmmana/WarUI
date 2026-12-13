import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F18',
  'Validation States and Helper Text',
  'field-status warning restyles the border; helper-text sits under the field.',
  [
    ['field-status', 'warning'],
    ['helper-text', 'Check the spelling'],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
