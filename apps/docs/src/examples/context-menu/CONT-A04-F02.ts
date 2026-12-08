import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A04-F02',
  'Keyboard navigation among items',
  'Arrows, Home and End skip disabled items.',
  {
    setup: ({ menu }) => {
      menu.items = [
        { id: 'a', label: 'One' },
        { id: 'b', label: 'Two', disabled: true },
        { id: 'c', label: 'Three' },
      ];
    },
    code: "menu.items = [{ id: 'a', label: 'One' }, { id: 'b', label: 'Two', disabled: true }, { id: 'c', label: 'Three' }];",
  },
);
