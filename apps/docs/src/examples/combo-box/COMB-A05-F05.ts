import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F05',
  'Overflow mode: wrap',
  'chip-layout wrap lets chips flow onto more lines.',
  [
    ['multiple', true],
    ['chip-layout', 'wrap'],
  ],
  {
    setup: (box) => {
      box.values = countries.slice(0, 6);
    },
  },
);
