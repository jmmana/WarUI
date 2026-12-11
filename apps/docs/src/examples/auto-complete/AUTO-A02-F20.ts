import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteODataAdapter } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A02-F20',
  'OData adapter',
  'autoCompleteODataAdapter builds the $filter with the escaped query (stubbed service).',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.adapter = autoCompleteODataAdapter({
        serviceUrl: 'https://odata.example.test',
        entitySet: 'Countries',
        fetch: (async () => ({
          ok: true,
          status: 200,
          json: async () => ({ value: countries.slice(0, 5) }),
        })) as never,
      });
    },
  },
);
