import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A01-F01',
  'Open and closed state management (open, defaultOpen)',
  'open, defaultOpen, isOpen and setOpen manage the state.',
  {
    setup: ({ d, log, button }) => {
      d.defaultOpen = true;
      button('setOpen(true)', () => d.setOpen(true));
      button('setOpen(false)', () => d.setOpen(false));
      button('isOpen', () => log(`isOpen: ${d.isOpen}`));
    },
    code: "d.defaultOpen = true;\nbutton('setOpen(true)', () => d.setOpen(true));\nbutton('setOpen(false)', () => d.setOpen(false));\nbutton('isOpen', () => log(`isOpen: ${d.isOpen}`));",
  },
);
