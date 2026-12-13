import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F17',
  'IME composition-aware searching',
  'Filtering and Enter commits wait for compositionend.',
  [],
  {
    setup: (f) => {
      f.options = ['東京', '大阪', '京都'];
    },
  },
);
