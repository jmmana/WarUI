import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A03-F07',
  'Width matching and min width',
  'The menu can match the button width or keep a minimum width.',
  {
    setup: ({ d, button }) => {
      d.label = 'A rather wide dropdown button';
      button('Match width', () => {
        d.matchWidth = true;
        void d.show();
      });
      button('Minimum 20rem', () => {
        d.matchWidth = false;
        d.style.setProperty('--war-dropdown-min-width', '20rem');
        void d.show();
      });
    },
    code: "d.label = 'A rather wide dropdown button';\nbutton('Match width', () => { d.matchWidth = true; void d.show(); });\nbutton('Minimum 20rem', () => { d.matchWidth = false; d.style.setProperty('--war-dropdown-min-width', '20rem'); void d.show(); });",
  },
);
