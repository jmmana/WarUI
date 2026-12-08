import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A02-F06',
  'Disabled items',
  'A disabled item ignores activation.',
  {
    setup: ({ menu }) => {
      menu.items = [
        { id: 'a', label: 'Copy' },
        {
          id: 'b',
          label: 'Paste',
          disabled: true,
          disabledReason: 'Clipboard is empty',
        },
      ];
    },
    code: "menu.items = [{ id: 'a', label: 'Copy' }, { id: 'b', label: 'Paste', disabled: true, disabledReason: 'Clipboard is empty' }];",
  },
);
