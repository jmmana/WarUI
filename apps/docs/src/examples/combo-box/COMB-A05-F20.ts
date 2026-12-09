import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F20',
  "Expandable '+N more' overflow popover",
  'Press "+N more" to see the hidden chips.',
  [
    ['multiple', true],
    ['max-chips', '2'],
  ],
  {
    setup: (box) => {
      box.values = countries.slice(0, 6);
    },
  },
);
