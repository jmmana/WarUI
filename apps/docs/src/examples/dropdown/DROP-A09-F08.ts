import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A09-F08',
  'Numbering systems and digits',
  'The counter uses the chosen digits.',
  {
    attributes: [
      ['multiple', true],
      ['select-all', true],
    ],
    setup: ({ drop, button }) => {
      drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map(
        (label) => ({ id: label.toLowerCase(), label }),
      );
      for (const value of ['latn', 'arab', 'thai'] as const)
        button(value, () => {
          drop.numberingSystem = value;
          void drop.show();
        });
    },
    code: "drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map((label) => ({ id: label.toLowerCase(), label }));\nfor (const value of ['latn', 'arab', 'thai'] as const) button(value, () => { drop.numberingSystem = value; void drop.show(); });",
  },
);
