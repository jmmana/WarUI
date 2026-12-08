import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A08-F04',
  'Density and size scales',
  'Item height follows density.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ drop, button }) => {
      for (const value of ['compact', 'comfortable', 'spacious'] as const)
        button(value, () => {
          drop.density = value;
          void drop.show();
        });
    },
    code: "for (const value of ['compact', 'comfortable', 'spacious'] as const) button(value, () => { drop.density = value; void drop.show(); });",
  },
);
