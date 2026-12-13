import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F09',
  'Suffix Slot',
  'suffix-text (or slot suffix) adds a unit after the text.',
  [['suffix-text', '.com']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
