import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A03-F10',
  'Arrow or caret pointing to the anchor',
  'An arrow points at the area.',
  {
    attributes: [
      ['arrow', true],
      ['arrow-size', '12'],
      ['offset', '8'],
      ['placement', 'bottom'],
    ],
    setup: ({ menu, area, button }) => {
      button('Open menu', () => void menu.openForElement(area));
    },
    code: "button('Open menu', () => void menu.openForElement(area));",
  },
);
