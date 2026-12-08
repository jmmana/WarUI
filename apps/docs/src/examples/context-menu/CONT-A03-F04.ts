import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A03-F04',
  'Offset and alignment fine-tuning',
  'Shift the menu from the area.',
  {
    setup: ({ menu, area, button }) => {
      button('offset 30', () => {
        menu.offset = 30;
        void menu.openForElement(area);
      });
      button('align 60', () => {
        menu.alignOffset = 60;
        void menu.openForElement(area);
      });
    },
    code: "button('offset 30', () => { menu.offset = 30; void menu.openForElement(area); });\nbutton('align 60', () => { menu.alignOffset = 60; void menu.openForElement(area); });",
  },
);
