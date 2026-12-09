import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A02-F02',
  'Remember last chosen action',
  'The last chosen entry becomes the primary action and survives a reload.',
  {
    setup: ({ d, button }) => {
      d.split = true;
      d.storageKey = 'docs-remember';
      d.rememberChoice = true;
      button('Forget', () => d.forgetChoice());
    },
    code: "d.split = true;\nd.storageKey = 'docs-remember';\nd.rememberChoice = true;\nbutton('Forget', () => d.forgetChoice());",
  },
);
