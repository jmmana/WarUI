import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  "SPEE-A05-F04",
  "Visible :focus-visible focus rings on trigger & action buttons",
  "A visible focus ring, with its own colour token.",
  {
    setup: ({ d, button }) => {
      d.style.setProperty('--war-focus-ring-color', 'var(--war-color-danger)');
      button('Focus the trigger with the keyboard', () => d.focusTrigger());
    },
    code: "d.style.setProperty('--war-focus-ring-color', 'var(--war-color-danger)');\nbutton('Focus the trigger with the keyboard', () => d.focusTrigger());",
  },
);
