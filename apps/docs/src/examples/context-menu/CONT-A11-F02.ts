import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A11-F02',
  'Large menus',
  '300 searchable items.',
  {
    attributes: [
      ['searchable', true],
      ['max-height', '240'],
    ],
    setup: ({ menu }) => {
      menu.items = Array.from({ length: 300 }, (_, i) => ({
        id: `row-${i}`,
        label: `Action ${i + 1}`,
      }));
    },
    code: 'menu.items = Array.from({ length: 300 }, (_, i) => ({ id: `row-${i}`, label: `Action ${i + 1}` }));',
  },
);
