import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F27',
  'Pseudo-localization and RTL pseudo mode for testing',
  'pseudoLocale shows accented, padded labels so untranslated text stands out.',
  [['pseudoLocale', true]],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
