import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F20',
  'Composing multiple providers with priority',
  'priority orders the sections and limit caps each one.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
      f.suggestionProviders = [
        {
          id: 'late',
          label: 'Later',
          priority: 2,
          limit: 2,
          items: () => [
            { text: 'L1', section: 'late' },
            { text: 'L2', section: 'late' },
            { text: 'L3', section: 'late' },
          ],
        },
        {
          id: 'early',
          label: 'First',
          priority: 1,
          items: () => [{ text: 'E1', section: 'early' }],
        },
      ];
    },
  },
);
