import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F07',
  'Pinned items on empty query',
  'emptyQuery.pinned lists shortcuts that always show on an empty query.',
  [['open-on-focus', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.emptyQuery = { pinned: ['Canada', 'Mexico'], pinnedLabel: 'Shortcuts' };
    },
  },
);
