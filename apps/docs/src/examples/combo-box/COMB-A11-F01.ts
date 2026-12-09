import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A11-F01',
  'Fixed-Height List Virtualization (10,000 Options)',
  '10,000 options, only the visible rows are in the DOM.',
  [['virtual-scroll', true]],
  {
    options: Array.from({ length: 10000 }, (_, i) => `Row ${i + 1}`),
    actions: [
      [
        'Open',
        (box) => {
          box.show();
        },
      ],
      [
        'Rows in DOM',
        (box) => box.shadowRoot?.querySelectorAll('[role=option]').length,
      ],
    ],
  },
);
