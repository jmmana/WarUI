import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A08-F09',
  'Layering token',
  'The menu sits above a high overlay.',
  {
    setup: ({ menu }) => {
      menu.style.setProperty('--war-context-z-index', '5000');
    },
    code: "menu.style.setProperty('--war-context-z-index', '5000');",
  },
);
