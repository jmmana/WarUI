import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A11-F15',
  'Efficient Multi-Select at Scale',
  '5,000 options in a multiple selection stay light because rows are virtualized and chips are capped.',
  [
    ['multiple', true],
    ['checkboxes', true],
    ['virtual-scroll', true],
    ['max-chips', '3'],
  ],
  {
    options: Array.from({ length: 5000 }, (_, i) => `Row ${i + 1}`),
    actions: [
      [
        'Select 1,000',
        (box) => {
          box.values = Array.from({ length: 1000 }, (_, i) => `Row ${i + 1}`);
          return box.selectedValues.length;
        },
      ],
    ],
  },
);
