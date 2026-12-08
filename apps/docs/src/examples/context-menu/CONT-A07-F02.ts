import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A07-F02',
  'Keyboard menu navigation',
  'Arrows, Home, End, Enter, Space and Escape.',
  {
    setup: ({ menu, log }) => {
      menu.addEventListener('keydown', (e) => log(`key ${e.key}`));
    },
    code: "menu.addEventListener('keydown', (e) => log(`key ${e.key}`));",
  },
);
