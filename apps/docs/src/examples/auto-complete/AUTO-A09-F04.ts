import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F04',
  'Inline Autofill of Remaining Text',
  'autofill inline completes the typed prefix; the suffix is selected.',
  [['autofill', 'inline']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
