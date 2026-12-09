import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A06-F09',
  'Shift Along the Cross Axis',
  'A list wider than the field slides back inside the window instead of overflowing.',
  [['popup-width', '30rem']],
  {
    actions: [
      [
        'Open',
        (box) => {
          box.show();
        },
      ],
      [
        'Toggle shift',
        (box) => {
          box.noShift = !box.noShift;
          box.show();
          return { shift: !box.noShift };
        },
      ],
    ],
  },
);
