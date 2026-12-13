import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F07',
  'Floating Label',
  'The label sits inside the field and floats up on focus or when filled.',
  [
    ['label', 'Country'],
    ['label-position', 'floating'],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
