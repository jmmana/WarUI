import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F12',
  'Precomputed Normalized Search Index',
  'autoCompleteBuildIndex folds case and accents once; searching only scans the keys.',
  [['virtual-scroll', true]],
  {
    setup: (f) => {
      f.options = bigList;
      f.itemHeight = 32;
      f.listHeight = 240;
    },
  },
);
