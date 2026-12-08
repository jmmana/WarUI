import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  "SPEE-A06-F10",
  "Print & high-DPI visual clarity (@media print)",
  "When printing, a floating dial is hidden and shadows are removed.",
  {
    setup: ({ d, button }) => {
      d.printHidden = 'print';
      button('Print this page', () => window.print());
    },
    code: "d.printHidden = 'print';\nbutton('Print this page', () => window.print());",
  },
);
