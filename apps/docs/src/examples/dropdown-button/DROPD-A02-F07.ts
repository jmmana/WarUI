import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A02-F07',
  'Selection mode menu',
  'With selectable, the chosen entry stays marked and labels the button.',
  {
    setup: ({ d }) => {
      d.selectable = true;
      d.items = [
        { id: 'day', label: 'Day' },
        { id: 'week', label: 'Week' },
        { id: 'month', label: 'Month' },
      ];
      d.value = 'week';
    },
    code: "d.selectable = true;\nd.items = [{ id: 'day', label: 'Day' }, { id: 'week', label: 'Week' }, { id: 'month', label: 'Month' }];\nd.value = 'week';",
  },
);
