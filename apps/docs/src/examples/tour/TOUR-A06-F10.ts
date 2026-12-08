import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A06-F10',
  'Step transitions and entrance styles',
  'Cards enter by fade, slide or scale, per tour or per step.',
  {
    setup: ({ s, button }) => {
      for (const entrance of ['fade', 'slide', 'scale', 'none'] as const)
        button(entrance, () => {
          s.entrance = entrance;
          s.duration = 600;
          s.stop();
          s.start();
        });
    },
    code: "for (const entrance of ['fade', 'slide', 'scale', 'none'] as const) button(entrance, () => { s.entrance = entrance; s.duration = 600; s.stop(); s.start(); });",
  },
);
