import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F22',
  'IME composition-aware querying',
  'No request is made while an IME composition is in progress; the final text is queried when it ends.',
  [['debounce', 0]],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(200);
    },
  },
);
