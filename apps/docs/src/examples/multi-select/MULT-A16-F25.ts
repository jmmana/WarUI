import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F25',
  'Async validation pending state',
  'data-validating is set while the async validator runs.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.asyncValidators = [
        async (v) => {
          await new Promise((r) => setTimeout(r, 1000));
          return v.length > 2 ? { key: 'max', message: 'Too many' } : null;
        },
      ];
    },
    actions: [
      [
        'Select 3',
        (f) => {
          f.value = ['Apple', 'Banana', 'Cherry'];
          return { validating: f.hasAttribute('data-validating') };
        },
      ],
    ],
  },
);
