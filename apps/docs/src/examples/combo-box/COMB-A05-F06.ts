import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F06',
  "Single-line overflow with '+N more' indicator",
  'One line of chips followed by a "+N more" button.',
  [
    ['multiple', true],
    ['chip-layout', 'single-line'],
  ],
  {
    setup: (box) => {
      box.values = countries.slice(0, 6);
    },
  },
);
