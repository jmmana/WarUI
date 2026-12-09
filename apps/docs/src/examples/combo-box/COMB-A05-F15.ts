import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F15',
  'Chip colours',
  'chipColor picks a theme colour per value.',
  [['multiple', true]],
  {
    setup: (box) => {
      box.chipColor = (value) =>
        ({
          Canada: 'primary',
          Japan: 'success',
          Mexico: 'warning',
          Brazil: 'danger',
        })[String(value)];
      box.values = ['Canada', 'Japan', 'Mexico', 'Brazil'];
    },
  },
);
