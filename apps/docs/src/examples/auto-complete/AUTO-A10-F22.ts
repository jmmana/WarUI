import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F22',
  'Focus restoration after commit, close and remount',
  'After a pick the input keeps focus with the caret at the end.',
  [],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
