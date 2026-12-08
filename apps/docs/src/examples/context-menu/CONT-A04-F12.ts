import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A04-F12',
  'Activation from touch without hover emulation',
  'A single tap chooses an item.',
  {
    setup: ({ menu }) => {
      menu.style.setProperty('--war-context-item-min-height', '44px');
    },
    code: "menu.style.setProperty('--war-context-item-min-height', '44px');",
  },
);
