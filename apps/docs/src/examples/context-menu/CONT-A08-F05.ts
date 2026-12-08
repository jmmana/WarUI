import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A08-F05',
  'Style encapsulation',
  'A hostile page rule for buttons does not reach the items.',
  {
    setup: ({ menu, area, stage, button, el }) => {
      stage.append(el('style', 'button { letter-spacing: .5em }'));
      button('Open menu', () => void menu.openForElement(area));
    },
    code: "stage.append(el('style', 'button { letter-spacing: .5em }'));\nbutton('Open menu', () => void menu.openForElement(area));",
  },
);
