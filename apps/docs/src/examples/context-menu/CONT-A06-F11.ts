import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A06-F11',
  'Multi-select context and bulk actions',
  'The count heads the bulk actions.',
  {
    setup: ({ menu, log, button }) => {
      menu.items = [
        { id: 'move', label: 'Move all' },
        { id: 'delete', label: 'Delete all', tone: 'danger' },
      ];
      menu.selectionCount = 2;
      button('Select one more', () => {
        menu.selectionCount++;
        log(`selected ${menu.selectionCount}`);
      });
    },
    code: "menu.items = [{ id: 'move', label: 'Move all' }, { id: 'delete', label: 'Delete all', tone: 'danger' }];\nmenu.selectionCount = 2;\nbutton('Select one more', () => { menu.selectionCount++; log(`selected ${menu.selectionCount}`); });",
  },
);
