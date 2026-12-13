import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F16',
  'Label-in-Name and Voice Control Support',
  'The visible label text starts the accessible name of the field.',
  [['label', 'Country']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
