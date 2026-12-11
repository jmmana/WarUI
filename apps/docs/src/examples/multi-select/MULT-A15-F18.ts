import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F18',
  'Creatable Values and Orphan Value Validation',
  'A custom validator rejects values that break a pattern, including stale values that are not in the options.',
  [['allow-create', true]],
  {
    setup: (f) => {
      f.value = ['stale'];
      f.validators = [
        (v, c) =>
          v.find((x) => !/^[a-z]{2,20}$/.test(String(x)))
            ? {
                key: 'pattern',
                message: 'Tags must be lowercase without spaces.',
              }
            : null,
      ];
    },
    actions: [
      [
        'Add valid tag',
        async (f) => {
          f.value = ['ok'];
          await f.updateComplete;
          return { errors: f.errors };
        },
      ],
    ],
  },
);
