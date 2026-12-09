import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A02-F08',
  'Declarative item list binding',
  'Change the array and the menu follows.',
  {
    setup: ({ menu, button }) => {
      let n = 1;
      button('Add item', () => {
        menu.items = [
          ...(menu.items ?? []),
          { id: `x${n}`, label: `Added ${n++}` },
        ];
      });
    },
    code: "let n = 1;\nbutton('Add item', () => { menu.items = [...(menu.items ?? []), { id: `x${n}`, label: `Added ${n++}` }]; });",
  },
);
