import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A23-F22',
  'Multi-Select Lookup Cells Storing Key Arrays',
  'multiple mode keeps an array of keys with a +N overflow chip.',
  [
    ['multiple', true],
    ['max-visible-tags', '2'],
  ],
  {
    actions: [['Stored keys', (f) => ({ keys: f.selection })]],
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany', 'Japan', 'Canada'];
    },
  },
);
