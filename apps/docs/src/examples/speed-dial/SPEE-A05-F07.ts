import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A05-F07',
  'Windows High Contrast (forced-colors: active) adaptation',
  'In forced-colours mode the buttons use system colours.',
  {
    setup: ({ d, log }) => {
      d.openDial();
      d.closeOnOutsideClick = false;
      log(
        `forced-colors active: ${window.matchMedia?.('(forced-colors: active)').matches}`,
      );
    },
    code: "d.openDial();\nd.closeOnOutsideClick = false;\nlog(`forced-colors active: ${window.matchMedia?.('(forced-colors: active)').matches}`);",
  },
);
