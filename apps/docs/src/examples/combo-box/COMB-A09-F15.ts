import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F15',
  'RTL popup alignment and collision handling',
  'In RTL the list aligns to the right edge of the field and stays inside the window.',
  [
    ['dir', 'rtl'],
    ['popup-width', '22rem'],
  ],
  {
    options: ['مصر', 'المغرب', 'الأردن'],
    actions: [
      [
        'Open',
        (box) => {
          box.show();
        },
      ],
    ],
  },
);
