import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A11-F16',
  'Stable Keys and Efficient Data Updates',
  'Replacing the data keeps the selection, matched by value.',
  [
    ['value-field', 'id'],
    ['text-field', 'name'],
  ],
  {
    options: [
      { id: '1', name: 'Alpha' },
      { id: '2', name: 'Beta' },
    ],
    setup: (box) => {
      box.value = '2';
    },
    actions: [
      [
        'New data',
        (box) => {
          box.options = [
            { id: '3', name: 'Gamma' },
            { id: '2', name: 'Beta (renamed)' },
          ];
          return box.value;
        },
      ],
    ],
  },
);
