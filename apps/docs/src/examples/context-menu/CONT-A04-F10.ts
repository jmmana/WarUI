import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A04-F10',
  'Scrollable menu body',
  'The body scrolls with the highlight in view.',
  {
    attributes: [['max-height', '180']],
    setup: ({ menu }) => {
      menu.items = Array.from({ length: 30 }, (_, i) => ({
        id: `row-${i}`,
        label: `Action ${i + 1}`,
      }));
    },
    code: 'menu.items = Array.from({ length: 30 }, (_, i) => ({ id: `row-${i}`, label: `Action ${i + 1}` }));',
  },
);
