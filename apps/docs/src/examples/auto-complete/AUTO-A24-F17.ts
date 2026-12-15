import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A24-F17',
  'Sensitive field mode',
  'sensitive turns off history, cache, autofill and spellcheck in one switch.',
  [['sensitive', true]],
  {
    actions: [
      [
        'Record x',
        async (f) => {
          f.recordRecent('x');
          return await f.getRecent();
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
      f.recentSearches = {};
    },
  },
);
