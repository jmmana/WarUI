import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A08-F02',
  'Light, dark and auto themes',
  'Change the theme of one dropdown.',
  {
    setup: ({ drop, button }) => {
      button('dark', () => drop.setAttribute('data-war-theme', 'dark'));
      button('light', () => drop.setAttribute('data-war-theme', 'light'));
    },
    code: "button('dark', () => drop.setAttribute('data-war-theme', 'dark'));\nbutton('light', () => drop.setAttribute('data-war-theme', 'light'));",
  },
);
