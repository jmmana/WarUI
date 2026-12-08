import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A04-F03',
  'Enter and Space activation on trigger & action buttons without page scroll',
  'Enter and Space activate the trigger and the focused action.',
  {
    setup: ({ d, button }) => {
      button('Focus the trigger, then press Enter or Space', () =>
        d.focusTrigger(),
      );
    },
    code: "button('Focus the trigger, then press Enter or Space', () => d.focusTrigger());",
  },
);
