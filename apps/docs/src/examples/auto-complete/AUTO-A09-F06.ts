import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F06',
  'Autofill Case Reconciliation',
  "autofill-case suggestion rewrites the text in the suggestion's casing.",
  [
    ['autofill', 'inline'],
    ['autofill-case', 'suggestion'],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
