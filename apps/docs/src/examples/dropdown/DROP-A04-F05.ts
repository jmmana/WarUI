import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A04-F05',
  'Selection limits',
  'At least one and at most two.',
  {
    attributes: [
      ['multiple', true],
      ['min-selected', '1'],
      ['max-selected', '2'],
      ['placeholder', 'Fruit'],
    ],
    setup: ({ drop }) => {
      drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map(
        (label) => ({ id: label.toLowerCase(), label }),
      );
      drop.values = ['apple'];
    },
    code: "drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map((label) => ({ id: label.toLowerCase(), label }));\ndrop.values = ['apple'];",
  },
);
