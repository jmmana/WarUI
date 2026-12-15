import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F25',
  'User pin/unpin from recents',
  'pinRecent keeps an entry through clearRecent({ includePins: false }).',
  [],
  {
    actions: [
      [
        'Pin Alpha',
        async (f) => {
          await f.addRecent('Alpha');
          await f.addRecent('Beta');
          await f.pinRecent('Alpha');
          return await f.getRecent();
        },
      ],
      [
        'Clear except pins',
        async (f) => {
          await f.clearRecent({ includePins: false });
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
