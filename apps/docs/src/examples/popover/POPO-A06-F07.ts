import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A06-F07',
  'Motion and micro-interactions',
  'Compare full and reduced motion.',
  {
    attributes: [
      ['transition', 'scale'],
      ['duration', '500'],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, button }) => {
      for (const value of ['auto', 'full', 'reduce'] as const)
        button(value, () => {
          pop.motion = value;
          void pop.show();
        });
    },
    code: "for (const value of ['auto', 'full', 'reduce'] as const) button(value, () => { pop.motion = value; void pop.show(); });",
  },
);
