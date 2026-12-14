import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F19',
  'Async popular and contextual providers with caching',
  "A provider's items may be async; cacheMs reuses the answer and provider-error reports a failure.",
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
      f.suggestionProviders = [
        {
          id: 'trending',
          label: 'Trending',
          cacheMs: 5000,
          items: () =>
            new Promise((resolve) =>
              setTimeout(
                () => resolve([{ text: 'Delta', section: 'trending' }]),
                400,
              ),
            ),
        },
      ];
    },
  },
);
