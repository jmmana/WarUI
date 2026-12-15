import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F11',
  'Loading, Empty and Error Status Announcements',
  'The status region and aria-busy follow the async source: loading, empty, error.',
  [['debounce', '0']],
  {
    setup: async (f) => {
      f.options = countries;
      f.dataSource = async ({ query }) => {
        await new Promise((r) => setTimeout(r, 600));
        return countries.filter((c) =>
          c.toLowerCase().includes(query.toLowerCase()),
        );
      };
    },
  },
);
