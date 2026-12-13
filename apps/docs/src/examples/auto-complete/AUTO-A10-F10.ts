import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F10',
  'Shift+Tab and focus-out closing',
  'Shift+Tab and clicking away close the list with the same policy as Tab.',
  [['tab-behavior', 'discard']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
