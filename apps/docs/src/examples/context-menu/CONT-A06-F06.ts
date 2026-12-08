import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A06-F06',
  'Live item updates while open',
  'A clock updates while the menu stays open.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ menu }) => {
      let n = 0;
      const timer = setInterval(() => {
        if (!menu.isConnected) {
          clearInterval(timer);
          return;
        }
        if (menu.open)
          menu.items = [{ id: 'sync', label: `Synced ${++n} times` }];
      }, 700);
    },
    code: "let n = 0;\nconst timer = setInterval(() => {\n  if (!menu.isConnected) { clearInterval(timer); return; }\n  if (menu.open) menu.items = [{ id: 'sync', label: `Synced ${++n} times` }];\n}, 700);",
  },
);
