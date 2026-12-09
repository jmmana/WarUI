import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A16-F15',
  'Reduced motion support',
  'With the reduce preference, no transition and no smooth scrolling run.',
  {
    setup: ({ s, log, button }) => {
      log(
        `reduced motion: ${matchMedia('(prefers-reduced-motion: reduce)').matches}`,
      );
      button('Motion off', () => {
        s.motion = 'reduced';
      });
    },
    code: "log(`reduced motion: ${matchMedia('(prefers-reduced-motion: reduce)').matches}`);\nbutton('Motion off', () => { s.motion = 'reduced'; });",
  },
);
