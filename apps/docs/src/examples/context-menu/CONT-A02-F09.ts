import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A02-F09',
  'Custom item content projection',
  'A custom renderer; items still activate.',
  {
    setup: ({ menu }) => {
      menu.itemTemplate = (item) => `${item.label} (${item.id})`;
    },
    code: 'menu.itemTemplate = (item) => `${item.label} (${item.id})`;',
  },
);
