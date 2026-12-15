import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F26',
  'Accessible announcements and keyboard map for empty-query panels',
  'getEmptyPanelSummary and announceEmptyPanel speak the empty-query sections; getKeyboardMap lists the panel keys.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
      f.recentSearches = { maxItems: 5 };
      f.emptyPanelSummary = (sections) =>
        `${sections.map((s) => `${s.count} ${s.label.toLowerCase()}`).join(', ')} suggestions available`;
    },
    actions: [
      [
        'Add recent and announce',
        async (f) => {
          await f.addRecent('Alpha');
          await f.addRecent('Beta');
          return await f.announceEmptyPanel();
        },
      ],
      ['Keyboard map', async (f) => (await f.getKeyboardMap()).emptyPanel],
    ],
  },
);
