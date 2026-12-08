import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A02-F11',
  'Empty menu state',
  'An empty menu says so and can be dismissed.',
  {
    attributes: [['empty-message', 'Nothing to do']],
    setup: ({ menu }) => {
      menu.items = [];
    },
    code: 'menu.items = [];',
  },
);
