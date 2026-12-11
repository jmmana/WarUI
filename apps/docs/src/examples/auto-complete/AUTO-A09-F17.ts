import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries, remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F17',
  'Async Typeahead Race Reconciliation',
  'A slow remote source: completion applies only to the response for the current text.',
  [
    ['autofill', 'inline'],
    ['debounce', '0'],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.dataSource = remoteCountries(400);
    },
  },
);
