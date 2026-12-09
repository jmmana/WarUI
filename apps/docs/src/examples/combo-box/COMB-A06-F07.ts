import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A06-F07',
  'Placement and Offset',
  'Choose the side, the alignment and the gap of the list.',
  [['popup-width', '18rem']],
  {
    actions: [
      [
        'top',
        (box) => {
          box.placement = 'top';
          box.show();
        },
      ],
      [
        'bottom',
        (box) => {
          box.placement = 'bottom';
          box.show();
        },
      ],
      [
        'end',
        (box) => {
          box.align = 'end';
          box.show();
        },
      ],
      [
        'offset 16',
        (box) => {
          box.offset = 16;
          box.show();
        },
      ],
    ],
  },
);
