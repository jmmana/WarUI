import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F01',
  'Built-in localized UI strings via the locale option',
  'locale es swaps the default texts (No results, Loading...) for Spanish.',
  [['locale', 'es']],
  {
    setup: (f) => {
      f.options = ['Uno', 'Dos'];
    },
  },
);
