import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A07-F03',
  'Active item management',
  'Roving focus or aria-activedescendant.',
  {
    setup: ({ drop, button }) => {
      for (const value of ['roving', 'activedescendant'] as const)
        button(value, () => {
          drop.focusMode = value;
          void drop.show();
        });
    },
    code: "for (const value of ['roving', 'activedescendant'] as const) button(value, () => { drop.focusMode = value; void drop.show(); });",
  },
);
