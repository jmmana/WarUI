import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
export default warAutocompleteExample(
  'AUTO-A02-F14',
  'Streaming incremental results (async iterables)',
  'An async generator yields batches; war-batch is logged for each one.',
  [
    ['debounce', '0'],
    ['stream-mode', 'append'],
  ],
  {
    setup: async (f) => {
      f.dataSource = async function* () {
        for (const c of [
          countries.slice(0, 4),
          countries.slice(4, 8),
          countries.slice(8),
        ]) {
          await new Promise((r) => setTimeout(r, 400));
          yield c;
        }
      } as never;
    },
  },
);
