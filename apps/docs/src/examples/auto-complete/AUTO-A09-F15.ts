import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F15',
  'IME Composition Safety',
  'Autofill and Enter commits are skipped while an IME composition is active.',
  [['autofill', 'inline']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
