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
        (f) => {
          f.addRecent('Alpha');
          f.addRecent('Beta');
          f.pinRecent('Alpha');
          return f.getRecent();
        },
      ],
      [
        'Clear except pins',
        (f) => {
          f.clearRecent({ includePins: false });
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
