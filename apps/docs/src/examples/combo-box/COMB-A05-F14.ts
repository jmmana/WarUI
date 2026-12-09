import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F14',
  'Custom chip templates',
  'chipTemplate draws each chip.',
  [['multiple', true]],
  {
    setup: (box) => {
      box.chipTemplate = (_value, label) => `📍 ${label}`;
      box.values = ['Canada', 'Japan'];
    },
  },
);
