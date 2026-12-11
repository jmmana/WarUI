import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F16',
  'Query middleware',
  'A chain trims the query and skips searches shorter than 2 characters.',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.options = countries;
      f.queryMiddleware = [
        (q, next) => next(q.trim()),
        (q, next) => (q.length < 2 ? null : next(q)),
      ];
      f.dataSource = async ({ query }: { query: string }) =>
        countries.filter((c) => c.toLowerCase().includes(query.toLowerCase()));
    },
  },
);
