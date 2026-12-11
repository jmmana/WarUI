import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F06',
  'Looping (wrap-around) navigation',
  'loop-navigation off stops at the first and last option.',
  [['loop-navigation', false]],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
