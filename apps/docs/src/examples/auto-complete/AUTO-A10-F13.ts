import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F13',
  'Backspace and Delete with inline completion',
  'Deleting never re-completes the text just removed.',
  [['autofill', 'inline']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
