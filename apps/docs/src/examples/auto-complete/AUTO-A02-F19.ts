import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteRestAdapter } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A02-F19',
  'REST adapter',
  'autoCompleteRestAdapter reads itemsPath from a JSON endpoint (a local stub stands in for the server).',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.adapter = autoCompleteRestAdapter({
        url: 'https://api.example.test/countries',
        queryParam: 'q',
        itemsPath: 'rows',
        fetch: (async (url: string) => ({
          ok: true,
          status: 200,
          json: async () => ({
            rows: countries.filter((c) =>
              c
                .toLowerCase()
                .includes(
                  new URL(url).searchParams.get('q')?.toLowerCase() ?? '',
                ),
            ),
          }),
        })) as never,
      });
    },
  },
);
