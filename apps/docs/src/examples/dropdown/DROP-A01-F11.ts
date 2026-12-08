import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A01-F11',
  'Programmatic control',
  'Call the methods and read the cause in the log.',
  {
    setup: ({ drop, button }) => {
      button('show()', () => void drop.show());
      button('hide()', () => void drop.hide());
      button('toggle()', () => void drop.toggle());
    },
    code: "button('show()', () => void drop.show());\nbutton('hide()', () => void drop.hide());\nbutton('toggle()', () => void drop.toggle());",
  },
);
