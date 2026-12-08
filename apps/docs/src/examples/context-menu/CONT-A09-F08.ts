import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A09-F08',
  'Platform-aware shortcut formatting',
  'Override the names of modifier keys.',
  {
    setup: ({ menu, area, button }) => {
      button('Windows names', () => {
        menu.keyNames = { mod: 'Ctrl' };
        void menu.openForElement(area);
      });
      button('Mac names', () => {
        menu.keyNames = { mod: '⌘' };
        void menu.openForElement(area);
      });
    },
    code: "button('Windows names', () => { menu.keyNames = { mod: 'Ctrl' }; void menu.openForElement(area); });\nbutton('Mac names', () => { menu.keyNames = { mod: '⌘' }; void menu.openForElement(area); });",
  },
);
