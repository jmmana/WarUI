import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A08-F09',
  'Item layout and slot templates',
  'A custom template for each item; selection still works.',
  {
    attributes: [
      ['selectable', true],
      ['placeholder', 'Choose fruit'],
    ],
    setup: ({ drop }) => {
      drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map(
        (label) => ({ id: label.toLowerCase(), label }),
      );
      drop.itemTemplate = (item) =>
        `${item.label} · ${item.label.length} letters`;
    },
    code: "drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map((label) => ({ id: label.toLowerCase(), label }));\ndrop.itemTemplate = (item) => `${item.label} · ${item.label.length} letters`;",
  },
);
