import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F26',
  'Adaptive debounce based on observed latency',
  'The debounce follows the latency of the source, kept between 50 and 600 ms.',
  [['debounce', 250]],
  {
    setup: (f) => {
      f.adaptiveDebounce = { minMs: 50, maxMs: 600, factor: 0.5 };
      f.dataSource = remoteCountries(500);
    },
  },
);
