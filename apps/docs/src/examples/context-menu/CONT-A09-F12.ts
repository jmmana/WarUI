import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A09-F12',
  'Accent-insensitive type search',
  'Typing "ec" finds Éclair.',
  {
    attributes: [['searchable', true]],
    setup: ({ menu }) => {
      menu.items = ['Éclair', 'Crème', 'Tea'].map((label) => ({
        id: label,
        label,
      }));
    },
    code: "menu.items = ['Éclair', 'Crème', 'Tea'].map((label) => ({ id: label, label }));",
  },
);
