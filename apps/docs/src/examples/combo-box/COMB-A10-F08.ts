import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F08',
  'High-contrast theme and forced-colors support',
  'Under forced colours the active option and chips use system colours; try your system high-contrast mode.',
  [['multiple', true]],
  {
    setup: (box) => {
      box.values = ['Japan'];
    },
  },
);
