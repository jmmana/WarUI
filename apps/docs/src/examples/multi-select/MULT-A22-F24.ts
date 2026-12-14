import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F24',
  'Benchmark comparison and CI regression gate',
  'multiSelectBenchCompare flags a scenario slower than the threshold percent.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Describe',
        () => ({
          note: 'multiSelectBenchCompare(baseline, candidate, thresholdPct) returns deltas and pass',
        }),
      ],
    ],
  },
);
