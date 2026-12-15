import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F19',
  'Plugin registration and lifecycle',
  'use() registers a plugin with install and middleware.',
  [],
  {
    actions: [['Plugin errors', async (f) => await f.getPluginErrors()]],
    setup: (f) => {
      f.options = ['One', 'Two'];
      f.use({
        name: 'demo',
        install: () => console.info('installed'),
        resultsMiddleware: (items) => items,
      });
    },
  },
);
