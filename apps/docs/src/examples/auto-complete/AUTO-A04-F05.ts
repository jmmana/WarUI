import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F05',
  'Throttle mode with leading and trailing edges',
  'In throttle mode the first keystroke queries at once, then at most one query per interval.',
  [
    ['input-rate-mode', 'throttle'],
    ['throttle-edges', 'both'],
    ['debounce', 400],
  ],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(100);
    },
  },
);
