import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A08-F10',
  'Divider and group label tokens',
  'Colour the divider and headings.',
  {
    setup: ({ menu }) => {
      menu.style.setProperty(
        '--war-context-divider-color',
        'var(--war-color-primary)',
      );
      menu.style.setProperty(
        '--war-context-group-label-color',
        'var(--war-color-primary)',
      );
      menu.items = [
        { id: 'a', label: 'Copy', group: 'Edit' },
        { id: 's', label: '', type: 'separator' },
        { id: 'b', label: 'Zoom', group: 'View' },
      ];
    },
    code: "menu.style.setProperty('--war-context-divider-color', 'var(--war-color-primary)');\nmenu.style.setProperty('--war-context-group-label-color', 'var(--war-color-primary)');\nmenu.items = [{ id: 'a', label: 'Copy', group: 'Edit' }, { id: 's', label: '', type: 'separator' }, { id: 'b', label: 'Zoom', group: 'View' }];",
  },
);
