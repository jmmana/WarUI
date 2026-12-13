import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F04',
  'Published size budgets from CI artifacts',
  'Budgets compare against CI-measured sizes; without a measurement a module shows pending.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Describe',
        () => ({
          note: 'multiSelectBudgetCheck(budgets, measured) returns pass, fail or pending per module',
        }),
      ],
    ],
  },
);
