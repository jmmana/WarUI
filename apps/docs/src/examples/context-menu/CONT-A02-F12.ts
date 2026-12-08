import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A02-F12',
  'Loading state inside the menu',
  'Items appear when they are ready.',
  {
    setup: ({ menu }) => {
      menu.items = undefined;
      menu.cache = false;
      menu.loadItems = () =>
        new Promise((done) =>
          setTimeout(() => done([{ id: 'ok', label: 'Ready' }]), 900),
        );
    },
    code: "menu.items = undefined;\nmenu.cache = false;\nmenu.loadItems = () => new Promise((done) => setTimeout(() => done([{ id: 'ok', label: 'Ready' }]), 900));",
  },
);
