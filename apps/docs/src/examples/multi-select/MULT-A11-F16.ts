import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F16',
  'Resolving selected values that are not loaded',
  'Selected keys outside the loaded page resolve in batches of resolve-batch-size.',
  [['resolve-batch-size', '10']],
  {
    setup: (f) => {
      f.options = ['Loaded 1'];
      f.resolveValues = (keys) =>
        Promise.resolve(
          keys
            .filter((k) => String(k) !== 'Missing')
            .map((k) => ({ value: k, label: `Resolved ${String(k)}` })),
        );
      f.value = ['Loaded 1', 'Remote 1', 'Remote 2', 'Missing'];
    },
    actions: [
      [
        'Retry resolve',
        async (f) => ({ unresolved: [...(await f.retryResolve()).keys()] }),
      ],
    ],
  },
);
