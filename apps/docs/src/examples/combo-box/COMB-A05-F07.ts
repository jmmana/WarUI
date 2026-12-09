import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F07',
  'Collapse chips on blur',
  'Chips collapse to a count when focus leaves and come back on focus.',
  [
    ['multiple', true],
    ['collapse-on-blur', true],
  ],
  {
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
  },
);
