import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F04',
  'Underlined Variant',
  'Only a bottom border on a transparent background.',
  [['field-variant', 'underlined']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
