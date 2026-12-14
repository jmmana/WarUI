import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteAsyncMockSource,
  autoCompleteSourceRecorder,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F12',
  'Data-source call recorder',
  'Each call is logged with query, start, settle time and status.',
  [],
  {
    actions: [
      [
        'Record two calls',
        async () => {
          const rec = autoCompleteSourceRecorder(
            autoCompleteAsyncMockSource(['a', 'b'], { latencyMs: 20 }),
          );
          await rec.source({ query: 'a' });
          await rec.source({ query: 'b' });
          rec.expectCalls(['a', 'b']);
          return rec.calls;
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
