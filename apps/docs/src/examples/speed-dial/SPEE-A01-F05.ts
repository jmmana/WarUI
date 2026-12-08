import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A01-F05',
  'Automatic close on action selection (closeOnSelect="true" | "false")',
  'close-on-select decides whether the dial stays open after an action.',
  {
    setup: ({ d, log, button }) => {
      button('Toggle closeOnSelect', () => {
        d.closeOnSelect = !d.closeOnSelect;
        log(`closeOnSelect: ${d.closeOnSelect}`);
      });
    },
    code: "button('Toggle closeOnSelect', () => { d.closeOnSelect = !d.closeOnSelect; log(`closeOnSelect: ${d.closeOnSelect}`); });",
  },
);
