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
        async (f) => {
          await f.addRecent('Alpha');
          await f.addRecent('Beta');
          return await f.exportRecent();
        },
      ],
      [
        'Replace list',
        async (f) => {
          await f.setRecent(['One', 'Two']);
          return await f.getRecent();
        },
      ],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
      f.recentSearches = { maxItems: 5 };
    },
  },
);
