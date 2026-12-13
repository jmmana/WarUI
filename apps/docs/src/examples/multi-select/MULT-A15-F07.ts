import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F07',
  'Touched, Dirty and Pristine State',
  'touched, dirty and pristine are exposed as properties, data attributes and a statechange event; dirtiness ignores order.',
  [],
  {
    setup: (f) => {
      f.value = ['Japan', 'Brazil'];
      f.markAsPristine();
    },
    actions: [
      [
        'Add Canada',
        async (f) => {
          f.select('Canada');
          await f.updateComplete;
          return { dirty: f.dirty, touched: f.touched };
        },
      ],
      [
        'Mark touched',
        async (f) => {
          f.markAsTouched();
          return { touched: f.touched };
        },
      ],
      [
        'Mark pristine',
        async (f) => {
          f.markAsPristine();
          return { dirty: f.dirty };
        },
      ],
    ],
  },
);
