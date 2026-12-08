import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A08-F10',
  'Highlight, selection and indicator styles',
  'Check, bar or dot.',
  {
    attributes: [
      ['selectable', true],
      ['placeholder', 'Choose fruit'],
    ],
    setup: ({ drop, button }) => {
      drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map(
        (label) => ({ id: label.toLowerCase(), label }),
      );
      drop.value = 'banana';
      for (const value of ['check', 'bar', 'dot'] as const)
        button(value, () => {
          drop.indicator = value;
          void drop.show();
        });
    },
    code: "drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map((label) => ({ id: label.toLowerCase(), label }));\ndrop.value = 'banana';\nfor (const value of ['check', 'bar', 'dot'] as const) button(value, () => { drop.indicator = value; void drop.show(); });",
  },
);
