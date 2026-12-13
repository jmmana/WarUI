import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F13',
  'Stale Query Cancellation and Result Ordering',
  "Only the latest query's results are shown, also with a delayed filter.",
  [
    ['filter-delay-ms', '150'],
    ['virtual-scroll', true],
  ],
  {
    setup: (f) => {
      f.options = bigList;
      f.itemHeight = 32;
      f.listHeight = 240;
    },
  },
);
