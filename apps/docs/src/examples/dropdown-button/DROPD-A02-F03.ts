import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A02-F03',
  'Default and primary action',
  'defaultItem names the entry the primary button runs.',
  {
    setup: ({ d, button }) => {
      d.split = true;
      d.defaultItem = 'open';
      button('Make Rename the default', () => {
        d.defaultItem = 'rename';
      });
    },
    code: "d.split = true;\nd.defaultItem = 'open';\nbutton('Make Rename the default', () => { d.defaultItem = 'rename'; });",
  },
);
