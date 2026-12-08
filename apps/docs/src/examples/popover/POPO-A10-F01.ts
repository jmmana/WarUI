import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A10-F01',
  'Plain JavaScript usage',
  'The element reacts to calls and fires DOM events.',
  {
    setup: ({ pop, button }) => {
      button('show()', () => void pop.show());
      button('hide()', () => void pop.hide());
      button('toggle()', () => void pop.toggle());
    },
    code: "button('show()', () => void pop.show());\nbutton('hide()', () => void pop.hide());\nbutton('toggle()', () => void pop.toggle());",
  },
);
