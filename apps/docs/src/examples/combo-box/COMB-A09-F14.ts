import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F14',
  'RTL chips and directional keyboard navigation',
  'Chips run right to left and the arrow keys follow the reading direction.',
  [
    ['dir', 'rtl'],
    ['multiple', true],
    ['reorderable', true],
  ],
  {
    options: ['مصر', 'المغرب', 'الأردن'],
    setup: (box) => {
      box.values = ['مصر', 'المغرب'];
    },
  },
);
