import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F06',
  'Stable Item Keys and DOM Node Recycling',
  'itemKey gives each row a stable identity so rows are reused across filter updates.',
  [['virtual-scroll', true]],
  {
    setup: (f) => {
      f.options = bigList;
      f.itemHeight = 32;
      f.listHeight = 240;
      f.itemKey = (i) => i;
    },
  },
);
