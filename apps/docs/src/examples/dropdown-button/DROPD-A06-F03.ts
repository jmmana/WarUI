import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A06-F03',
  'High-contrast theme',
  'theme="high-contrast" uses system colours and thick borders.',
  {
    setup: ({ d, button }) => {
      d.theme = 'high-contrast';
      button('Toggle', () => {
        d.theme = d.theme === 'auto' ? 'high-contrast' : 'auto';
      });
    },
    code: "d.theme = 'high-contrast';\nbutton('Toggle', () => { d.theme = d.theme === 'auto' ? 'high-contrast' : 'auto'; });",
  },
);
