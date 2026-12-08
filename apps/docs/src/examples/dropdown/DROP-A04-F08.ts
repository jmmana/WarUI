import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A04-F08',
  'Default and reset values',
  'reset() returns to the default.',
  {
    attributes: [
      ['selectable', true],
      ['placeholder', 'Choose fruit'],
      ['default-value', 'banana'],
    ],
    setup: ({ drop, log, button }) => {
      drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map(
        (label) => ({ id: label.toLowerCase(), label }),
      );
      button('reset()', () => drop.reset());
      button('dirty?', () => log(`dirty ${drop.dirty}`));
    },
    code: "drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map((label) => ({ id: label.toLowerCase(), label }));\nbutton('reset()', () => drop.reset());\nbutton('dirty?', () => log(`dirty ${drop.dirty}`));",
  },
);
