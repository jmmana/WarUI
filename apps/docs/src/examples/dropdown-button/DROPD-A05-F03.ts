import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A05-F03',
  'Focus management',
  'focus() reaches the button and focus returns to it after the menu closes.',
  {
    setup: ({ d, button }) => {
      d.split = true;
      d.defaultItem = 'new';
      button('focus()', () => d.focus());
      button('focusPrimary()', () => d.focusPrimary());
      button('focusTrigger()', () => d.focusTrigger());
    },
    code: "d.split = true;\nd.defaultItem = 'new';\nbutton('focus()', () => d.focus());\nbutton('focusPrimary()', () => d.focusPrimary());\nbutton('focusTrigger()', () => d.focusTrigger());",
  },
);
