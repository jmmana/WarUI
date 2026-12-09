import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A07-F17',
  'Forced Colors and High-Contrast Support',
  'In forced-colors mode the active option uses Highlight and chips keep a system border.',
  [['multiple', true]],
  {
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
  },
);
