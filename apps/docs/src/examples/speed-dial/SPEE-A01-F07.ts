import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A01-F07',
  'Change cancellation via event.preventDefault() on war-toggle',
  'Cancelling war-open-change keeps the dial as it is.',
  {
    setup: ({ d, log, button }) => {
      let locked = true;
      d.addEventListener('war-open-change', (event) => {
        if (locked) {
          event.preventDefault();
          log('refused');
        }
      });
      button('Lock or unlock', () => {
        locked = !locked;
        log(`locked: ${locked}`);
      });
    },
    code: "let locked = true;\nd.addEventListener('war-open-change', (event) => { if (locked) { event.preventDefault(); log('refused'); } });\nbutton('Lock or unlock', () => { locked = !locked; log(`locked: ${locked}`); });",
  },
);
