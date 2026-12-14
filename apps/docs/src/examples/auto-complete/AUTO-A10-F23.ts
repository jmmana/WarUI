import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F23',
  'Focus restoration inside dialogs and nested overlays',
  'Closing the list leaves focus on the input so a surrounding dialog trap is undisturbed.',
  [],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
