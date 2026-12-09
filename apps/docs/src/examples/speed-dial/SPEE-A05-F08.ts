import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A05-F08',
  'prefers-reduced-motion instant open/close & icon rotation transitions',
  'Reduced motion opens and closes instantly.',
  {
    setup: ({ d, button }) => {
      for (const motion of ['auto', 'reduce', 'full'] as const)
        button(motion, () => {
          d.motion = motion;
          d.toggleDial();
        });
    },
    code: "for (const motion of ['auto', 'reduce', 'full'] as const)\n  button(motion, () => { d.motion = motion; d.toggleDial(); });",
  },
);
