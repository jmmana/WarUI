import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A10-F01',
  'Plain JavaScript usage',
  'Listen to DOM events and call methods.',
  {
    setup: ({ drop, button }) => {
      button('activateItem("open")', () => void drop.activateItem('open'));
    },
    code: "button('activateItem(\"open\")', () => void drop.activateItem('open'));",
  },
);
