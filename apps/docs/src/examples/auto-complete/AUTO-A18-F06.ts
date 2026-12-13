import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F06',
  'Locale-aware collation for suggestion sorting',
  'collate with locale sv puts a-umlaut after z.',
  [
    ['collate', true],
    ['locale', 'sv'],
  ],
  {
    setup: (f) => {
      f.options = ['Zebra', 'Ärlig', 'Apple', 'Öl'];
    },
  },
);
