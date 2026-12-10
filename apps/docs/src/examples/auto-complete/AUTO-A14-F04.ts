import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F04',
  'Load-more action row',
  'With load-mode=button a Load more button ends the list while pages remain.',
  [
    ['debounce', 0],
    ['page-size', 5],
    ['load-mode', 'button'],
    ['load-more-text', 'Show more results'],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(20, 200);
    },
  },
);
