import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F18',
  'Creatable Values and Orphan Value Validation',
  'entry-pattern rejects typed text before it becomes a chip, and allow-orphans="false" reports stale values that are not among the options.',
  [
    ['allow-create', true],
    ['entry-pattern', '^[a-z]{2,20}$'],
    ['allow-orphans', 'false'],
  ],
  {
    setup: (f) => {
      f.value = ['stale'];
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
