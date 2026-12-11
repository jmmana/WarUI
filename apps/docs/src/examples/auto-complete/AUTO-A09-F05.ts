import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F05',
  'Autofill Suppression on Deletion',
  'Backspace and Delete never re-complete the text you just removed.',
  [['autofill', 'inline']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
