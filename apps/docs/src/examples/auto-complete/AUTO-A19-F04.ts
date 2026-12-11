import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F04',
  'enterkeyhint and Enter-key action mapping',
  "enter-action search labels the virtual keyboard's action key.",
  [['enter-action', 'search']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
