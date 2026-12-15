import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F23',
  'Programmatic history API with import and export',
  'addRecent, setRecent, exportRecent and importRecent manage the list in code.',
  [],
  {
    actions: [
      [
        'Add and export',
        (f) => {
          f.addRecent('Alpha');
          f.addRecent('Beta');
          return f.exportRecent();
        },
      ],
      [
        'Replace list',
        (f) => {
          f.setRecent(['One', 'Two']);
          return f.getRecent();
        },
      ],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
      f.recentSearches = { maxItems: 5 };
    },
  },
);
