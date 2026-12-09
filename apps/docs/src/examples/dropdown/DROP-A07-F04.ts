import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A07-F04',
  'Focus on open and return on close',
  'Choose where focus lands.',
  {
    attributes: [
      ['selectable', true],
      ['placeholder', 'Choose fruit'],
    ],
    setup: ({ drop, button }) => {
      drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map(
        (label) => ({ id: label.toLowerCase(), label }),
      );
      drop.value = 'cherry';
      for (const where of ['first', 'last', 'selected'] as const)
        button(where, () => {
          drop.initialFocus = where;
          void drop.show();
        });
    },
    code: "drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map((label) => ({ id: label.toLowerCase(), label }));\ndrop.value = 'cherry';\nfor (const where of ['first', 'last', 'selected'] as const) button(where, () => { drop.initialFocus = where; void drop.show(); });",
  },
);
