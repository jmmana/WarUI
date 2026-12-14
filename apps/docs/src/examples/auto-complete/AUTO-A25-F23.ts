import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteAsyncMockSource,
  autoCompleteStaleGuard,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F23',
  'Stale-response race simulation',
  'A slow early request is dropped when a newer one has already answered.',
  [],
  {
    actions: [
      [
        'Race two queries',
        async () => {
          const dropped: string[] = [];
          const guard = autoCompleteStaleGuard(
            autoCompleteAsyncMockSource(['ab', 'abc'], {
              latencyByQuery: { a: 120, ab: 10 },
            }),
            (q) => dropped.push(q),
          );
          const slow = guard({ query: 'a' });
          const fast = guard({ query: 'ab' });
          return { fast: await fast, slow: await slow, dropped };
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
