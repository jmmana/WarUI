import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  "SPEE-A04-F10",
  "Clean hover grace / bridge between trigger and adjacent action items",
  "With hover opening, the pointer can cross the gap to the actions.",
  {
    setup: ({ d, log }) => {
      d.style.margin = '9rem 3rem';
      d.trigger = 'hover click';
      d.gap = '1rem';
      log('hover the trigger and move up to an action');
    },
    code: "d.style.margin = '9rem 3rem';\nd.trigger = 'hover click';\nd.gap = '1rem';\nlog('hover the trigger and move up to an action');",
  },
);
