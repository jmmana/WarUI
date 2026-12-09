import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A12-F06',
  'Render Props for Items and Values',
  'Functions render the options and the selected chips.',
  [['multiple', true]],
  {
    setup: (box) => {
      box.itemTemplate = (item, row) =>
        `${row.selected ? '● ' : '○ '}${String(item)}`;
      box.chipTemplate = (v) => String(v).toUpperCase();
      box.values = ['Japan'];
    },
  },
);
