import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A02-F02',
  'Separators between item groups',
  'Arrows skip the separators.',
  {
    setup: ({ menu }) => {
      menu.items = [
        { id: 'a', label: 'Cut' },
        { id: 's', label: '', type: 'separator' },
        { id: 'b', label: 'Select all' },
      ];
    },
    code: "menu.items = [{ id: 'a', label: 'Cut' }, { id: 's', label: '', type: 'separator' }, { id: 'b', label: 'Select all' }];",
  },
);
