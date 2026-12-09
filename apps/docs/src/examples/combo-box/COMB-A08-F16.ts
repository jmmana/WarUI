import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F16',
  'Dirty, Touched and Pristine Tracking',
  'Dirty, touched and pristine are tracked and reported by war-state-change.',
  [],
  {
    actions: [
      [
        'Read state',
        (box) => ({
          dirty: box.dirty,
          touched: box.touched,
          pristine: box.pristine,
        }),
      ],
      [
        'Mark pristine',
        (box) => {
          box.markAsPristine();
          return { pristine: box.pristine };
        },
      ],
    ],
  },
);
