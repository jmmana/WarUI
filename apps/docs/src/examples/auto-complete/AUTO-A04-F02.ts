import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F02',
  'Loading indicator with delay threshold',
  'Requests under 150 ms show no loading row; slower ones do. The input carries aria-busy.',
  [
    ['debounce', 0],
    ['loading-delay', 150],
  ],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(600);
    },
  },
);
