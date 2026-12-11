import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteGraphQLAdapter } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A02-F21',
  'GraphQL adapter',
  'autoCompleteGraphQLAdapter sends the document with variables (stubbed endpoint).',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.adapter = autoCompleteGraphQLAdapter({
        endpoint: 'https://gql.example.test',
        document: 'query($q:String){countries(q:$q)}',
        variables: (r) => ({ q: r.query }),
        itemsPath: 'countries',
        fetch: (async () => ({
          ok: true,
          status: 200,
          json: async () => ({ data: { countries: countries.slice(0, 6) } }),
        })) as never,
      });
    },
  },
);
