import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A07-F11',
  'Reduced motion and sensory preferences',
  'Reduce removes the animation.',
  {
    attributes: [
      ['transition', 'slide'],
      ['duration', '500'],
    ],
    setup: ({ drop, button }) => {
      for (const value of ['auto', 'reduce', 'full'] as const)
        button(value, () => {
          drop.motion = value;
          void drop.show();
        });
    },
    code: "for (const value of ['auto', 'reduce', 'full'] as const) button(value, () => { drop.motion = value; void drop.show(); });",
  },
);
