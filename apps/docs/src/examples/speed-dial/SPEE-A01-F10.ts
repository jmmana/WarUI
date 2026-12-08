import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A01-F10',
  'Optional backdrop scrim when expanded (backdrop="true" | "false")',
  'A backdrop dims the page while the dial is open.',
  {
    setup: ({ d, button }) => {
      d.backdrop = true;
      button('Toggle backdrop', () => {
        d.backdrop = !d.backdrop;
      });
    },
    code: "d.backdrop = true;\nbutton('Toggle backdrop', () => { d.backdrop = !d.backdrop; });",
  },
);
