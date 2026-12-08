import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  "SPEE-A04-F01",
  "Pointer hover and active press feedback on trigger & action buttons",
  "Trigger and actions react to hover and press.",
  {
    setup: ({ d, log }) => {
      d.openDial();
      d.closeOnOutsideClick = false;
      log('hover and press the buttons: elevation, tint and scale change');
    },
    code: "d.openDial();\nd.closeOnOutsideClick = false;\nlog('hover and press the buttons: elevation, tint and scale change');",
  },
);
