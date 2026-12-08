import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A04-F06',
  'Value, label and data separation',
  'Labels are for people, values for code.',
  {
    attributes: [
      ['selectable', true],
      ['placeholder', 'Choose fruit'],
    ],
    setup: ({ drop }) => {
      drop.items = [
        { id: '1', label: 'Euro', value: 'EUR', data: { decimals: 2 } },
        { id: '2', label: 'Yen', value: 'JPY', data: { decimals: 0 } },
      ];
    },
    code: "drop.items = [{ id: '1', label: 'Euro', value: 'EUR', data: { decimals: 2 } }, { id: '2', label: 'Yen', value: 'JPY', data: { decimals: 0 } }];",
  },
);
