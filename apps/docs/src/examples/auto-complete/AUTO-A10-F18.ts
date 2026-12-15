import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F18',
  'Keyboard behaviour during asynchronous loading',
  'Arrow keys keep working on stale results while a slow request runs.',
  [['debounce', '0']],
  {
    setup: async (f) => {
      f.options = countries;
      f.dataSource = async ({ query }) => {
        await new Promise((r) => setTimeout(r, 800));
        return countries.filter((c) =>
          c.toLowerCase().includes(query.toLowerCase()),
        );
      };
    },
  },
);
