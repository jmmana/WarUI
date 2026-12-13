import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F10',
  'Word-boundary matching with Intl.Segmenter',
  "match-mode wordStart matches the start of any word: type 'york'.",
  [['match-mode', 'wordStart']],
  {
    setup: (f) => {
      f.options = ['New York', 'Yorkshire', 'Newark'];
    },
  },
);
