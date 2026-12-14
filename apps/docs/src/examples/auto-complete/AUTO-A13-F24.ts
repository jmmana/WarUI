import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import {
  autoCompleteGenerateOptions,
  autoCompleteRunPerfBenchmark,
} from '@warlockcode/warui';

const thresholds = { 1000: 50, 10000: 250 } as const;

export default warAutocompleteExample(
  'AUTO-A13-F24',
  'Published benchmark results and regression history',
  'Each run is compared with a versioned threshold; the result shows whether it regressed.',
  [],
  {
    actions: [
      [
        'Run and compare with thresholds',
        async () => {
          const out: Record<string, unknown> = { schema: 1 };
          for (const [count, budgetMs] of Object.entries(thresholds))
            out[count] = await autoCompleteRunPerfBenchmark(
              () =>
                autoCompleteGenerateOptions({ count: Number(count), seed: 7 }),
              { budgetMs },
            );
          return out;
        },
      ],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
    },
  },
);
