import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F06',
  'Static Label',
  'A visible label above the field, tied to the input, with a required marker.',
  [
    ['label', 'Country'],
    ['label-position', 'top'],
    ['required', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
