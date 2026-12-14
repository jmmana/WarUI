import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteGenerateOptions,
  autoCompleteRunPerfBenchmark,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F25',
  'Performance budget tests',
  'A benchmark compares the median run time with a budget.',
  [],
  {
    actions: [
      [
        'Generate 10k options',
        () =>
          autoCompleteRunPerfBenchmark(
            () => autoCompleteGenerateOptions({ count: 10000, seed: 1 }),
            { budgetMs: 200 },
          ),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
