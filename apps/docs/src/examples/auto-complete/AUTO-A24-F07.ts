import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A24-F07',
  'Strict CSP compatibility (no inline scripts, no eval)',
  'Styles are constructable stylesheets and no code is built from strings.',
  [],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
