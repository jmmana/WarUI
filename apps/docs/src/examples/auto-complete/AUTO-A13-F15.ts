import { autoCompleteWorkerFilter } from '@warlockcode/warui';
import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

const metrics = Array.from(
  { length: 50000 },
  (_, i) => `metric.${i % 977}.value${i}`,
);

export default warAutocompleteExample(
  'AUTO-A13-F15',
  'Web Worker filtering option',
  'autoCompleteWorkerFilter filters 50,000 names in a dedicated worker and falls back to the main thread when workers are unavailable.',
  [['debounce', 0]],
  {
    setup: async (f) => {
      const worker = autoCompleteWorkerFilter(metrics);
      f.dataSource = async ({ query }) => {
        const found = await worker.filter(query);
        return {
          items: found.slice(0, 50),
          total: found.length,
          nextCursor: null,
        };
      };
    },
    actions: [['Uses worker?', () => typeof Worker !== 'undefined']],
  },
);
