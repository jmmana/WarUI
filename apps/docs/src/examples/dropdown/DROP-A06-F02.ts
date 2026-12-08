import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A06-F02',
  'Built-in search field',
  'The list filters and marks the match.',
  {
    attributes: [
      ['searchable', true],
      ['empty-message', 'No fruit'],
    ],
    setup: ({ drop }) => {
      drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map(
        (label) => ({ id: label.toLowerCase(), label }),
      );
    },
    code: "drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map((label) => ({ id: label.toLowerCase(), label }));",
  },
);
