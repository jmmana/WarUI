import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F19',
  'Forced Colors / Windows High Contrast Support',
  'In forced-colors mode borders, the active option and the checkmark use system colours.',
  [['selected-indicator', true]],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
