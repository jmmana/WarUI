import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F25',
  'Request lifecycle events',
  'war-request reports start, end and error of every request in the event log.',
  [['debounce', 0]],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(400);
    },
  },
);
