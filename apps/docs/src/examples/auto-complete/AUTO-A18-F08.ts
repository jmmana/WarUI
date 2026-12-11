import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F08',
  'Locale-specific case folding (Turkish, Azeri, Lithuanian)',
  "With locale tr, typing 'i' matches the dotted capital letter correctly.",
  [['locale', 'tr']],
  {
    setup: (f) => {
      f.options = ['İstanbul', 'Izmir'];
    },
  },
);
