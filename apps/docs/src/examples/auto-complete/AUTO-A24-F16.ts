import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteCreateLogger,
  autoCompleteRedactQuery,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A24-F16',
  'Query redaction in events and debug logs',
  'Debug logs show the query length only unless another mode is chosen.',
  [],
  {
    actions: [
      ['Length only', () => autoCompleteRedactQuery('secret query')],
      [
        'Salted hash',
        () => autoCompleteRedactQuery('secret query', 'hash', 'session-1'),
      ],
      [
        'Debug off is silent',
        () => {
          const lines: unknown[] = [];
          autoCompleteCreateLogger({ logger: (_m, d) => lines.push(d) })(
            'search',
            { query: 'x' },
          );
          return lines;
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
