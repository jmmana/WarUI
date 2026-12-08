import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A03-F12',
  'Reduced motion and instant mode',
  'Reduced motion jumps instead of gliding.',
  {
    setup: ({ d, button }) => {
      d.duration = 1200;
      for (const motion of ['auto', 'reduce', 'full'] as const)
        button(motion, () => {
          d.motion = motion;
          (d.container as HTMLElement).scrollTop = 0;
          d.scrollTo('reference');
        });
    },
    code: "d.duration = 1200;\nfor (const motion of ['auto', 'reduce', 'full'] as const)\n  button(motion, () => { d.motion = motion; (d.container as HTMLElement).scrollTop = 0; d.scrollTo('reference'); });",
  },
);
