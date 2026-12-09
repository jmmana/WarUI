import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A03-F05',
  'Slide transitions',
  'Slide changes fade, slide or cut.',
  {
    setup: ({ s, button }) => {
      for (const transition of ['fade', 'slide', 'none'] as const)
        button(transition, () => {
          s.transition = transition;
          s.duration = 500;
          s.open();
          s.next() || s.goTo(0);
        });
    },
    code: "for (const transition of ['fade', 'slide', 'none'] as const) button(transition, () => { s.transition = transition; s.duration = 500; s.open(); s.next() || s.goTo(0); });",
  },
);
