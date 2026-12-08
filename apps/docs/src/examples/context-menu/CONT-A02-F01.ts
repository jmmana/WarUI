import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A02-F01',
  'Menu items with label and action',
  'Each item runs its own action.',
  {
    setup: ({ menu, log }) => {
      menu.items = [
        { id: 'a', label: 'Say hello', action: () => log('hello') },
        { id: 'b', label: 'Say bye', action: () => log('bye') },
      ];
    },
    code: "menu.items = [{ id: 'a', label: 'Say hello', action: () => log('hello') }, { id: 'b', label: 'Say bye', action: () => log('bye') }];",
  },
);
