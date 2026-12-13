import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F11',
  'Grapheme-safe match highlighting',
  'Highlight ranges snap to grapheme clusters, so accents and emoji are never split.',
  [['highlight', true]],
  {
    setup: (f) => {
      f.options = ['Cafe\u0301 au lait', 'Cafe latte'];
    },
  },
);
