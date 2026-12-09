import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A03-F10',
  'Backdrop and focus trap options',
  'modal adds a backdrop and keeps focus inside the menu.',
  {
    setup: ({ d }) => {
      d.modal = true;
      d.backdrop = true;
      d.trapFocus = true;
    },
    code: 'd.modal = true;\nd.backdrop = true;\nd.trapFocus = true;',
  },
);
