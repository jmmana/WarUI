import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteAsyncMockSource } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F10',
  'Async mock source with latency, errors and paging',
  'Latency, forced failures, paging with total and hasMore, and abort.',
  [],
  {
    actions: [
      [
        'First page',
        () =>
          autoCompleteAsyncMockSource(['a1', 'a2', 'a3'], {
            latencyMs: 300,
            pageSize: 2,
          })({ query: 'a' }),
      ],
      [
        'Fail on query',
        () =>
          autoCompleteAsyncMockSource(['a'], { failOnQuery: ['boom'] })({
            query: 'boom',
          }).catch((e: Error) => e.message),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
