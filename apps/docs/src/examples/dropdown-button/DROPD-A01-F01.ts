import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A01-F01',
  'Button with a menu',
  'One button opens a menu; the open property follows it.',
  {
    setup: ({ d, button }) => {
      button('Open from code', () => {
        d.open = true;
      });
      button('Close from code', () => {
        d.open = false;
      });
    },
    code: "button('Open from code', () => { d.open = true; });\nbutton('Close from code', () => { d.open = false; });",
  },
);
