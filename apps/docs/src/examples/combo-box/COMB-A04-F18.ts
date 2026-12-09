import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F18',
  'Selected Chips Template and Overflow Summary',
  'Custom chips with a "+N more" summary of the rest.',
  [
    ['multiple', true],
    ['max-chips', '2'],
  ],
  {
    setup: (box) => {
      box.chipTemplate = (_v, label) => `★ ${label}`;
      box.values = countries.slice(0, 5);
    },
  },
);
