import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F01',
  'Free-solo single value',
  'free-solo accepts any typed text as the value; suggestions are only an aid.',
  [['free-solo', true]],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
