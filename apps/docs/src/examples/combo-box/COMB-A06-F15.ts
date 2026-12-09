import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A06-F15',
  'Reposition Strategy on Scroll, Resize and Anchor Movement',
  'Open the list, then scroll or resize the window: it follows the field.',
  [['strategy', 'fixed']],
  {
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
