import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A02-F01',
  'Split button',
  'split adds a primary button next to the menu button.',
  {
    setup: ({ d, button }) => {
      d.split = true;
      d.defaultItem = 'new';
      button('Toggle split', () => {
        d.split = !d.split;
      });
    },
    code: "d.split = true;\nd.defaultItem = 'new';\nbutton('Toggle split', () => { d.split = !d.split; });",
  },
);
