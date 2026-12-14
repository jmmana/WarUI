import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F03',
  'Configurable commit triggers for recording',
  'recordOn chooses which actions add an entry to recent searches.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
      f.recentSearches = { maxItems: 5, recordOn: ['select', 'enter', 'blur'] };
    },
  },
);
