import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F02',
  'Web Component <war-autocomplete> basic usage',
  'Plain custom element usage: attributes in, war-* events out.',
  [['placeholder', 'Pick a country']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
