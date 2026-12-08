import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A07-F10',
  'Reduced motion',
  'Reduced motion removes transitions and glide.',
  {
    setup: ({ s, button }) => {
      for (const motion of ['auto', 'reduce', 'full'] as const)
        button(motion, () => {
          s.motion = motion;
          s.transition = 'slide';
          s.open();
          s.next() || s.goTo(0);
        });
    },
    code: "for (const motion of ['auto', 'reduce', 'full'] as const) button(motion, () => { s.motion = motion; s.transition = 'slide'; s.open(); s.next() || s.goTo(0); });",
  },
);
