import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F03',
  'Filled Variant',
  'A tinted background with a bottom indicator line.',
  [['field-variant', 'filled']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
