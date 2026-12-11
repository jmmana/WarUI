import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F13',
  'Select-all option in the dropdown',
  'show-select-all pins a Select all row that toggles to Deselect all.',
  [
    ['multiple', true],
    ['show-select-all', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany'];
    },
  },
);
