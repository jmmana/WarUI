import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A04-F02',
  'Imperative focusTrigger() and focusFirstAction() focus helpers',
  'focusTrigger and focusFirstAction move focus from code.',
  {
    setup: async ({ d, button }) => {
      button('focusTrigger()', () => d.focusTrigger());
      button('focusFirstAction()', async () => {
        d.openDial();
        await d.updateComplete;
        d.focusFirstAction();
      });
    },
    code: "button('focusTrigger()', () => d.focusTrigger());\nbutton('focusFirstAction()', async () => { d.openDial(); await d.updateComplete; d.focusFirstAction(); });",
  },
);
