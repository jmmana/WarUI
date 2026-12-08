import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A08-F08',
  'Panel surface styles',
  'Raised, flat or glass.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ drop, button }) => {
      for (const value of ['raised', 'flat', 'glass'] as const)
        button(value, () => {
          drop.surface = value;
          void drop.show();
        });
    },
    code: "for (const value of ['raised', 'flat', 'glass'] as const) button(value, () => { drop.surface = value; void drop.show(); });",
  },
);
