import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A04-F08',
  'Looping navigation',
  'Toggle wrapping at the ends.',
  {
    setup: ({ menu, log, button }) => {
      button('Toggle loop', () => {
        menu.loop = !menu.loop;
        log(`loop ${menu.loop}`);
      });
    },
    code: "button('Toggle loop', () => { menu.loop = !menu.loop; log(`loop ${menu.loop}`); });",
  },
);
