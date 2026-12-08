import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A05-F02',
  'Escape key closes open speed dial and restores focus to trigger',
  'Escape closes the dial and returns focus to the trigger.',
  {
    setup: async ({ d, button }) => {
      button('Open and focus an action, then press Escape', async () => {
        d.openDial();
        await d.updateComplete;
        d.focusFirstAction();
      });
    },
    code: "button('Open and focus an action, then press Escape', async () => { d.openDial(); await d.updateComplete; d.focusFirstAction(); });",
  },
);
