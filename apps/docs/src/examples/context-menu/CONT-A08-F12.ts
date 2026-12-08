import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A08-F12',
  'Print media hiding',
  'Open the menu and print: it is left out unless you keep it.',
  {
    attributes: [['print-mode', 'hidden']],
    setup: ({ menu, area, doc, button }) => {
      button('Open menu', () => void menu.openForElement(area));
      button('Print preview', () => doc.defaultView?.print());
    },
    code: "button('Open menu', () => void menu.openForElement(area));\nbutton('Print preview', () => doc.defaultView?.print());",
  },
);
