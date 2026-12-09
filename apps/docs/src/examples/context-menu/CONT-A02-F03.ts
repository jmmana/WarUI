import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A02-F03',
  'Group labels and section headers',
  'Headings are not selectable.',
  {
    setup: ({ menu }) => {
      menu.items = [
        { id: 'h', label: 'Clipboard', type: 'label' },
        { id: 'a', label: 'Copy' },
        { id: 'b', label: 'Zoom in', group: 'View' },
      ];
    },
    code: "menu.items = [{ id: 'h', label: 'Clipboard', type: 'label' }, { id: 'a', label: 'Copy' }, { id: 'b', label: 'Zoom in', group: 'View' }];",
  },
);
