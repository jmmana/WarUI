import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A03-F05',
  'Keep open on select',
  'With closeOnSelect off the menu stays open after a choice.',
  {
    setup: ({ d, log, button }) => {
      d.closeOnSelect = false;
      button('Toggle closeOnSelect', () => {
        d.closeOnSelect = !d.closeOnSelect;
        log(`closeOnSelect: ${d.closeOnSelect}`);
      });
    },
    code: "d.closeOnSelect = false;\nbutton('Toggle closeOnSelect', () => { d.closeOnSelect = !d.closeOnSelect; log(`closeOnSelect: ${d.closeOnSelect}`); });",
  },
);
