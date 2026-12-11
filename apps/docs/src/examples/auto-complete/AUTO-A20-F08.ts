import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F08',
  'Popular items on empty query',
  'emptyQuery.popular supplies commonly chosen items.',
  [['open-on-focus', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.emptyQuery = { popular: ['Brazil', 'Japan'], popularLimit: 5 };
    },
  },
);
