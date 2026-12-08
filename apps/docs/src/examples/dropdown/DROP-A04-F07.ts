import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A04-F07',
  'Selected item on the trigger',
  'A custom renderer for the trigger.',
  {
    attributes: [
      ['selectable', true],
      ['placeholder', 'Choose fruit'],
    ],
    setup: ({ drop }) => {
      drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map(
        (label) => ({ id: label.toLowerCase(), label }),
      );
      drop.triggerRender = (selected) =>
        selected[0] ? `Fruit: ${selected[0].label}` : 'Pick a fruit';
    },
    code: "drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map((label) => ({ id: label.toLowerCase(), label }));\ndrop.triggerRender = (selected) => selected[0] ? `Fruit: ${selected[0].label}` : 'Pick a fruit';",
  },
);
