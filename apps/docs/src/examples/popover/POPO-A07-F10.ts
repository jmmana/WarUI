import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A07-F10',
  'Reduced motion',
  'auto follows the system setting; reduce removes the animation.',
  {
    attributes: [
      ['transition', 'slide'],
      ['duration', '500'],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, button }) => {
      for (const value of ['auto', 'reduce', 'full'] as const)
        button(value, () => {
          pop.motion = value;
          void pop.show();
        });
    },
    code: "for (const value of ['auto', 'reduce', 'full'] as const) button(value, () => { pop.motion = value; void pop.show(); });",
  },
);
