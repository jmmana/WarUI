import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A07-F16',
  'Visible Focus and Active-Option Indicators',
  'The focused input, the focused chip and the active option each have a visible indicator.',
  [['multiple', true]],
  {
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
  },
);
