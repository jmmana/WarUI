import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F02',
  'Helper text and error text',
  'hint stays under the field; the rule error replaces it after blur.',
  [
    ['hint', 'Pick your country'],
    ['required', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
