import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A04-F05',
  'Touch & coarse-pointer tap responsiveness without ghost clicks or text selection',
  'Taps respond at once and do not select text.',
  {
    setup: ({ d, log, button }) => {
      d.touchTargets = 'large';
      log(
        'tap the trigger on a touch screen: one tap, one toggle, no text selection',
      );
      button('Read user-select', () =>
        log(`user-select: ${getComputedStyle(d).userSelect}`),
      );
    },
    code: "d.touchTargets = 'large';\nlog('tap the trigger on a touch screen: one tap, one toggle, no text selection');\nbutton('Read user-select', () => log(`user-select: ${getComputedStyle(d).userSelect}`));",
  },
);
