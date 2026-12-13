import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F20',
  'Render Budgets with Graceful Degradation',
  'max-rendered 200 caps the rows; war-budget reports the cut.',
  [['max-rendered', '200']],
  {
    setup: (f) => {
      f.options = bigList;
      f.itemHeight = 32;
      f.listHeight = 240;
    },
  },
);
