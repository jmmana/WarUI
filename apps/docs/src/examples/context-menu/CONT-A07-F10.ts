import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A07-F10',
  'Touch target height',
  'Taller rows.',
  {
    setup: ({ menu }) => {
      menu.style.setProperty('--war-context-item-min-height', '48px');
    },
    code: "menu.style.setProperty('--war-context-item-min-height', '48px');",
  },
);
