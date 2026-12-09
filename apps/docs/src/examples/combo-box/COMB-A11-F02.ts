import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A11-F02',
  '100k+ Options with Configurable Overscan',
  '100,000 options with a configurable overscan.',
  [
    ['virtual-scroll', true],
    ['overscan', '3'],
  ],
  {
    options: Array.from({ length: 100000 }, (_, i) => `Row ${i + 1}`),
    actions: [
      [
        'Open',
        (box) => {
          box.show();
        },
      ],
      [
        'Overscan 20',
        (box) => {
          box.overscan = 20;
        },
      ],
      [
        'Rows in DOM',
        (box) => box.shadowRoot?.querySelectorAll('[role=option]').length,
      ],
    ],
  },
);
