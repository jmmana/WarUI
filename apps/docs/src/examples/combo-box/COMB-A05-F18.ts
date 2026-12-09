import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F18',
  'Reorder chips via keyboard',
  'Focus a chip and press Alt with Left or Right to move it.',
  [
    ['multiple', true],
    ['reorderable', true],
  ],
  {
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
  },
);
