import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A09-F07',
  'Locale formatting of values',
  'The trigger formats the chosen value.',
  {
    attributes: [
      ['selectable', true],
      ['placeholder', 'Choose fruit'],
    ],
    setup: ({ drop }) => {
      drop.items = [
        { id: '1250000', label: '1250000' },
        { id: '5000', label: '5000' },
      ];
      drop.lang = 'de-DE';
      drop.formatValue = (value) => drop.format.currency(Number(value), 'EUR');
    },
    code: "drop.items = [{ id: '1250000', label: '1250000' }, { id: '5000', label: '5000' }];\ndrop.lang = 'de-DE';\ndrop.formatValue = (value) => drop.format.currency(Number(value), 'EUR');",
  },
);
