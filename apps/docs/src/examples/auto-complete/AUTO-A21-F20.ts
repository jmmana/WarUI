import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F20',
  'Sample plugin: recent selections',
  'The reference plugin remembers recent picks locally and never sends data.',
  [],
  {
    setup: (f) => {
      f.options = ['One', 'Two'];
      f.recentSearches = { maxItems: 3 };
    },
  },
);
