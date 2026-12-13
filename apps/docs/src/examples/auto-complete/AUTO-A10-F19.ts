import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F19',
  'IME composition safety',
  'Enter, arrows and Escape belong to the IME while composing.',
  [],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
