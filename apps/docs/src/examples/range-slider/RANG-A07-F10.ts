import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A07-F10',
  'Reduced motion',
  'Reduced motion removes the thumb transitions.',
  {
    setup: ({ s, button }) => {
      for (const motion of ['auto', 'reduce', 'full'] as const)
        button(motion, () => {
          s.motion = motion;
        });
      button('Jump', () => s.setRange(Math.round(Math.random() * 40), 90));
    },
    code: "for (const motion of ['auto', 'reduce', 'full'] as const) button(motion, () => { s.motion = motion; });\nbutton('Jump', () => s.setRange(Math.round(Math.random() * 40), 90));",
  },
);
