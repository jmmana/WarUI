import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A03-F01',
  'Placement options',
  'Move the list around the button.',
  {
    attributes: [['arrow', true]],
    setup: ({ drop, button }) => {
      for (const value of [
        'bottom-start',
        'top-start',
        'right-start',
        'left-start',
      ] as const)
        button(value, () => {
          drop.placement = value;
          void drop.show();
        });
    },
    code: "for (const value of ['bottom-start', 'top-start', 'right-start', 'left-start'] as const) button(value, () => { drop.placement = value; void drop.show(); });",
  },
);
