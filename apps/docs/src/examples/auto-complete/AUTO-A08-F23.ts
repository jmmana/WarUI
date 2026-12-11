import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F23',
  'Form integration of free-text values',
  'name and required: free-text values submit like picked ones.',
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  ['name', 'tags'],
  ['required', true],
  {
    form: true,
    setup: (f) => {
      f.options = countries;
    },
  },
);
