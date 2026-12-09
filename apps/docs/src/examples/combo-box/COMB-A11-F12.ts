import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A11-F12',
  'Lazy Popup Mounting and Unmount Strategy',
  'With lazy, no option is rendered until the list opens.',
  [['lazy', true]],
  {
    options: Array.from({ length: 500 }, (_, i) => `Row ${i + 1}`),
    actions: [
      [
        'Rows in DOM',
        (box) => box.shadowRoot?.querySelectorAll('[role=option]').length,
      ],
      [
        'Open',
        (box) => {
          box.show();
        },
      ],
    ],
  },
);
