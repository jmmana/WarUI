import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F10',
  'Per-request timeout',
  'A request slower than timeout-ms fails with the error state.',
  [
    ['debounce', 0],
    ['timeout-ms', 500],
  ],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(2000);
    },
  },
);
