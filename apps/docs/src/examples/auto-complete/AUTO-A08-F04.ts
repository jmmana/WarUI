import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F04',
  'Creatable option row',
  'creatable adds a Create row when the text matches no option.',
  [['creatable', true]],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
