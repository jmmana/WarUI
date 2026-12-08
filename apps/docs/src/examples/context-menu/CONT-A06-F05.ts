import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A06-F05',
  'Staggered item enter animation',
  'Items arrive one after another.',
  {
    attributes: [['stagger', '80']],
    setup: ({ menu }) => {
      menu.items = Array.from({ length: 6 }, (_, i) => ({
        id: `row-${i}`,
        label: `Action ${i + 1}`,
      }));
    },
    code: 'menu.items = Array.from({ length: 6 }, (_, i) => ({ id: `row-${i}`, label: `Action ${i + 1}` }));',
  },
);
