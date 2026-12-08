import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A04-F11',
  'Keyboard Tab navigation from trigger into open action list',
  'Tab walks the actions and Shift+Tab walks back.',
  {
    setup: ({ d, button }) => {
      d.menu = false;
      button('Open and focus the trigger, then Tab', () => {
        d.openDial();
        d.focusTrigger();
      });
    },
    code: "d.menu = false;\nbutton('Open and focus the trigger, then Tab', () => { d.openDial(); d.focusTrigger(); });",
  },
);
