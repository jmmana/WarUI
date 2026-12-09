import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A01-F04',
  'Programmatic open and close',
  'Open and close from code.',
  {
    setup: ({ menu, area, button }) => {
      button('openAt(200, 200)', () => void menu.openAt(200, 200));
      button('openForElement()', () => void menu.openForElement(area));
      button('hide()', () => void menu.hide());
    },
    code: "button('openAt(200, 200)', () => void menu.openAt(200, 200));\nbutton('openForElement()', () => void menu.openForElement(area));\nbutton('hide()', () => void menu.hide());",
  },
);
