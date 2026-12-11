import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
export default warAutocompleteExample(
  'AUTO-A02-F18',
  'Data adapter contract (custom adapters)',
  'A custom adapter object with a fetch method and extra parameters.',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.extraParams = { tenant: 'demo' };
      f.adapter = {
        capabilities: {},
        fetch: async (r) => ({
          items: countries.filter((c) =>
            c.toLowerCase().includes(r.query.toLowerCase()),
          ),
        }),
      };
    },
  },
);
