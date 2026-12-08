import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A01-F08',
  'Imperative openDial(), closeDial(), and toggleDial() methods',
  'openDial, closeDial and toggleDial drive the dial from code.',
  {
    setup: ({ d, button }) => {
      button('openDial()', () => d.openDial());
      button('closeDial()', () => d.closeDial());
      button('toggleDial()', () => d.toggleDial());
    },
    code: "button('openDial()', () => d.openDial());\nbutton('closeDial()', () => d.closeDial());\nbutton('toggleDial()', () => d.toggleDial());",
  },
);
