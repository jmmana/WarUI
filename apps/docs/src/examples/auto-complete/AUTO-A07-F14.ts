import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F14',
  'Keep dropdown open and query after selection',
  'The list stays open after a pick; clear-query-on-select is turned off.',
  [['multiple', true]],
  {
    setup: (f) => {
      f.clearQueryOnSelect = false;
      f.options = countries;
      f.selection = ['Germany'];
    },
  },
);
