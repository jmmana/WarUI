import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F05',
  'Hide already-selected items from suggestions',
  'hide-selected removes picked countries from the list.',
  [
    ['multiple', true],
    ['hide-selected', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany'];
    },
  },
);
