import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A03-F06',
  'Matching trigger width',
  'The menu takes the width of the area.',
  {
    attributes: [
      ['match-width', true],
      ['placement', 'bottom-start'],
    ],
    setup: ({ menu, area, button }) => {
      button('Open menu', () => void menu.openForElement(area));
    },
    code: "button('Open menu', () => void menu.openForElement(area));",
  },
);
