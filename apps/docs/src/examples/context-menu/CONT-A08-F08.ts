import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A08-F08',
  'Destructive and selected tokens',
  'Own colours for danger and checked items.',
  {
    attributes: [['close-on-select', 'false']],
    setup: ({ menu }) => {
      menu.style.setProperty(
        '--war-context-destructive-color',
        'var(--war-color-warning)',
      );
      menu.style.setProperty(
        '--war-context-selected-bg',
        'var(--war-color-surface-subtle)',
      );
      menu.items = [
        { id: 'c', label: 'Checked', type: 'checkbox', checked: true },
        { id: 'd', label: 'Delete', tone: 'danger' },
      ];
    },
    code: "menu.style.setProperty('--war-context-destructive-color', 'var(--war-color-warning)');\nmenu.style.setProperty('--war-context-selected-bg', 'var(--war-color-surface-subtle)');\nmenu.items = [{ id: 'c', label: 'Checked', type: 'checkbox', checked: true }, { id: 'd', label: 'Delete', tone: 'danger' }];",
  },
);
