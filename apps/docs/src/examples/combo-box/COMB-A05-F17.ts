import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F17',
  'Reorder chips via drag and drop',
  'Drag a chip onto another to reorder the selection.',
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
