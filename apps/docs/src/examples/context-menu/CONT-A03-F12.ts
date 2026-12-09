import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A03-F12',
  'Position update on content size change',
  'Items arrive late and the menu repositions.',
  {
    setup: ({ menu, area, button }) => {
      button('Open then grow', () => {
        void menu.openForElement(area);
        setTimeout(() => {
          menu.items = Array.from({ length: 12 }, (_, i) => ({
            id: `row-${i}`,
            label: `Action ${i + 1}`,
          }));
        }, 700);
      });
    },
    code: "button('Open then grow', () => {\n  void menu.openForElement(area);\n  setTimeout(() => { menu.items = Array.from({ length: 12 }, (_, i) => ({ id: `row-${i}`, label: `Action ${i + 1}` })); }, 700);\n});",
  },
);
