import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import {
  autoCompleteGenerateOptions,
  autoCompleteRunPerfBenchmark,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A13-F23',
  'Reproducible benchmark harness',
  'Seeded datasets of a chosen size are generated and timed over several runs.',
  [],
  {
    actions: [1000, 10000, 50000].map(
      (count) =>
        [
          `Benchmark ${count} options`,
          () =>
            autoCompleteRunPerfBenchmark(
              () => autoCompleteGenerateOptions({ count, seed: 42 }),
              { runs: 5, budgetMs: 250 },
            ),
        ] as const,
    ),
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
    },
  },
);
