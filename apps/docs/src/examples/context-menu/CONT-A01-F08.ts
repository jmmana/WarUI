import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A01-F08',
  'Prevent open under conditions',
  'While locked the menu stays closed.',
  {
    setup: ({ menu, log, button }) => {
      let locked = false;
      menu.addEventListener('war-before-open', (event) => {
        if (locked) event.preventDefault();
      });
      button('Toggle lock', () => {
        locked = !locked;
        log(`locked ${locked}`);
      });
    },
    code: "let locked = false;\nmenu.addEventListener('war-before-open', (event) => { if (locked) event.preventDefault(); });\nbutton('Toggle lock', () => { locked = !locked; log(`locked ${locked}`); });",
  },
);
