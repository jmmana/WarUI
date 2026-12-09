import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F02',
  'Clear-all button',
  'The clear button removes every value at once.',
  [
    ['multiple', true],
    ['clearable', true],
  ],
  {
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
  },
);
