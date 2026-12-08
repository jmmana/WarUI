import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A05-F04',
  'Collapsible sections inline',
  'Fold and unfold the groups.',
  {
    attributes: [
      ['collapsible', true],
      ['close-on-select', 'false'],
    ],
    setup: ({ drop }) => {
      drop.items = [
        { id: 'a', label: 'Apple', group: 'Fruit' },
        { id: 'p', label: 'Pear', group: 'Fruit' },
        { id: 'c', label: 'Carrot', group: 'Vegetables' },
      ];
    },
    code: "drop.items = [{ id: 'a', label: 'Apple', group: 'Fruit' }, { id: 'p', label: 'Pear', group: 'Fruit' }, { id: 'c', label: 'Carrot', group: 'Vegetables' }];",
  },
);
