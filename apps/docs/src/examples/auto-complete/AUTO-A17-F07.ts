import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F07',
  'Density Settings',
  'field-density compact scales height, option padding and gaps together.',
  [['field-density', 'compact']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
