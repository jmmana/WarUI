import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F04',
  'Pluralized result-count announcements',
  'The status region speaks 1 result / N results with Intl.PluralRules.',
  [['locale', 'en']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
