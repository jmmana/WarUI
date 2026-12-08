import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A04-F09',
  'Persisted state',
  'Choose and reload: the choice is kept.',
  {
    attributes: [
      ['selectable', true],
      ['placeholder', 'Choose fruit'],
      ['storage-key', 'drop-demo'],
    ],
    setup: ({ drop }) => {
      drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map(
        (label) => ({ id: label.toLowerCase(), label }),
      );
    },
    code: "drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map((label) => ({ id: label.toLowerCase(), label }));",
  },
);
