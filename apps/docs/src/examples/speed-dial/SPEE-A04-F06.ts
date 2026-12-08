import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  "SPEE-A04-F06",
  "Optional auto-focus first action when opened via keyboard (autoFocusFirstAction)",
  "autoFocusFirstAction focuses the first action after keyboard opening.",
  {
    setup: ({ d, button }) => {
      d.autoFocusFirstAction = true;
      button('Focus the trigger, then press Enter', () => d.focusTrigger());
    },
    code: "d.autoFocusFirstAction = true;\nbutton('Focus the trigger, then press Enter', () => d.focusTrigger());",
  },
);
