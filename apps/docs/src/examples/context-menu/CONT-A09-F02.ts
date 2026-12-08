import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A09-F02',
  'Localised strings',
  'Built-in texts follow the language.',
  {
    setup: ({ menu, area, button }) => {
      menu.items = [];
      button('Español', () => {
        menu.lang = 'es';
        void menu.openForElement(area);
      });
    },
    code: "menu.items = [];\nbutton('Español', () => { menu.lang = 'es'; void menu.openForElement(area); });",
  },
);
