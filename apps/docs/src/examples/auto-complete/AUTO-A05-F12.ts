import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A05-F12',
  'Loading Template',
  'The loading text is configurable while the source answers (1.5 s).',
  [
    ['loading-text', 'Fetching countries…'],
    ['debounce', '0'],
  ],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(1500);
    },
  },
);
