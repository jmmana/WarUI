import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F26',
  'Screen-reader announcements for selection changes',
  'Each add/remove updates the polite live region with the count.',
  [['multiple', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany'];
    },
  },
);
