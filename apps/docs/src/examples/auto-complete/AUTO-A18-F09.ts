import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F09',
  'Unicode normalization (NFC/NFD/NFKC) in matching',
  "A decomposed 'e' + accent query matches the precomposed option.",
  [['ignore-diacritics', true]],
  {
    setup: (f) => {
      f.options = ['Café', 'Cafe'];
    },
  },
);
