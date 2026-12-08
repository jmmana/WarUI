import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A04-F09',
  'Mouse-to-keyboard highlight coordination',
  'Hover an item, then use arrows from there.',
  {
    setup: ({ menu, log }) => {
      menu.addEventListener('war-highlight', (e) =>
        log(`highlight ${(e as CustomEvent<{ id: string }>).detail.id}`),
      );
    },
    code: "menu.addEventListener('war-highlight', (e) => log(`highlight ${(e as CustomEvent<{ id: string }>).detail.id}`));",
  },
);
