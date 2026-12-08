import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A01-F11',
  'Open/close transition duration & stagger timing (transitionDuration, staggerDelay)',
  'Set the duration and the delay between actions, or turn animation off.',
  {
    setup: ({ d, log, button }) => {
      d.transitionDuration = 400;
      d.stagger = 120;
      button('Open slowly', () => d.openDial());
      button('Close', () => d.closeDial());
      button('Toggle animated', () => {
        d.animated = !d.animated;
        log(`animated: ${d.animated}`);
      });
    },
    code: "d.transitionDuration = 400;\nd.stagger = 120;\nbutton('Open slowly', () => d.openDial());\nbutton('Close', () => d.closeDial());\nbutton('Toggle animated', () => { d.animated = !d.animated; log(`animated: ${d.animated}`); });",
  },
);
