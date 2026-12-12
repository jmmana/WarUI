import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F18',
  'Limits on created and total entries',
  'max-created 2, max-selected 4 and max-entry-length 8.',
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  ['max-created', '2'],
  ['max-selected', '4'],
  ['max-entry-length', '8'],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
