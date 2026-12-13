import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F12',
  'Refresh and cache invalidation',
  'refresh() re-runs the query; clearCache() drops the cache first.',
  [['debounce', '0']],
  {
    actions: [
      ['Refresh', (f) => f.refresh()],
      ['Clear cache', (f) => f.clearCache()],
    ],
    setup: (f) => {
      f.options = countries;
      f.cache = true;
      f.dataSource = async ({ query }: { query: string }) =>
        countries.filter((c) => c.toLowerCase().includes(query.toLowerCase()));
    },
  },
);
