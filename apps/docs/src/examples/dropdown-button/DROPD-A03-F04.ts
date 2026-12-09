import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A03-F04',
  'Outside click and escape dismissal',
  'A click outside or Escape closes the menu; both can be turned off.',
  {
    setup: ({ d, log, button }) => {
      button('Keep open on outside click', () => {
        d.closeOnOutside = false;
        d.closeOnEscape = true;
        log('only Escape closes');
      });
      button('Open', () => d.show());
    },
    code: "button('Keep open on outside click', () => { d.closeOnOutside = false; d.closeOnEscape = true; log('only Escape closes'); });\nbutton('Open', () => d.show());",
  },
);
