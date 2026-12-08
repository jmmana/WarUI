import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A03-F09',
  'Panel animations',
  'Choose how the list enters.',
  {
    attributes: [['duration', '400']],
    setup: ({ drop, button }) => {
      for (const value of ['fade', 'scale', 'slide', 'none'] as const)
        button(value, () => {
          drop.transition = value;
          void drop.show();
        });
    },
    code: "for (const value of ['fade', 'scale', 'slide', 'none'] as const) button(value, () => { drop.transition = value; void drop.show(); });",
  },
);
