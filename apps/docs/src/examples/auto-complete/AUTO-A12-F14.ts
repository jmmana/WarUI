import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F14',
  'Reposition on Resize and Layout Change',
  'The list is recomputed on window resize; reposition() does it on demand.',
  [],
  {
    actions: [['Reposition', (f) => f.reposition()]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
