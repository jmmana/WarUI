import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A04-F02',
  'Checkbox items',
  'Items toggle independently.',
  {
    setup: ({ drop }) => {
      drop.items = [
        { id: 'grid', label: 'Show grid', type: 'checkbox', checked: true },
        { id: 'ruler', label: 'Show ruler', type: 'checkbox' },
      ];
    },
    code: "drop.items = [{ id: 'grid', label: 'Show grid', type: 'checkbox', checked: true }, { id: 'ruler', label: 'Show ruler', type: 'checkbox' }];",
  },
);
