import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A01-F12',
  'Restore focus on close',
  'Focus the area, open with Shift+F10 and press Escape.',
  {
    setup: ({ menu, area, log, button }) => {
      area.addEventListener('focus', () => log('focus is on the area'));
      button('Toggle returnFocus', () => {
        menu.returnFocus = !menu.returnFocus;
        log(`returnFocus ${menu.returnFocus}`);
      });
    },
    code: "area.addEventListener('focus', () => log('focus is on the area'));\nbutton('Toggle returnFocus', () => { menu.returnFocus = !menu.returnFocus; log(`returnFocus ${menu.returnFocus}`); });",
  },
);
