import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F10',
  'Cross-section deduplication',
  'An item that is both pinned and popular appears once; dedupeAcross false shows both.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
      f.emptyQuery = {
        pinned: ['Alpha'],
        popular: ['Alpha', 'Beta'],
        dedupeAcross: true,
      };
    },
  },
);
