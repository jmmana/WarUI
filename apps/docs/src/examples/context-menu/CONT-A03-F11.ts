import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A03-F11',
  'Virtual reference for custom anchors',
  'Anchor to a rectangle drawn on the page.',
  {
    setup: ({ menu, stage, button }) => {
      button('Use rectangle', () => {
        const box = stage.getBoundingClientRect();
        menu.anchorRect = {
          x: box.x + 20,
          y: box.y + 20,
          width: 120,
          height: 40,
        };
        void menu.show();
      });
    },
    code: "button('Use rectangle', () => {\n  const box = stage.getBoundingClientRect();\n  menu.anchorRect = { x: box.x + 20, y: box.y + 20, width: 120, height: 40 };\n  void menu.show();\n});",
  },
);
