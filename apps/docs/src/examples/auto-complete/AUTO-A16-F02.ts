import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F02',
  'Outlined Variant',
  'The default variant: a full border around the field.',
  [['field-variant', 'outlined']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
