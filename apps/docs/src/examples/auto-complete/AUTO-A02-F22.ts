import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
export default warAutocompleteExample(
  'AUTO-A02-F22',
  'Request interceptors and response transforms',
  'beforeRequest appends a marker, transformItems upper-cases the items.',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.adapter = {
        capabilities: {},
        fetch: async (r) => ({
          items: countries.filter((c) =>
            c.toLowerCase().includes(r.query.replace('!', '').toLowerCase()),
          ),
        }),
      };
      f.hooks = {
        beforeRequest: (r) => ({ ...r, query: `${r.query}!` }),
        transformItems: (items) => items.map((i) => String(i).toUpperCase()),
      };
    },
  },
);
