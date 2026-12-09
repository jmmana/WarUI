import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A05-F03',
  'Arrow-key (ArrowUp/ArrowDown/ArrowLeft/ArrowRight) & Home/End action navigation',
  'Arrows, Home and End move between the actions.',
  {
    setup: async ({ d, button }) => {
      button('Open, then use the arrows, Home and End', async () => {
        d.openDial();
        await d.updateComplete;
        d.focusFirstAction();
      });
    },
    code: "button('Open, then use the arrows, Home and End', async () => { d.openDial(); await d.updateComplete; d.focusFirstAction(); });",
  },
);
