import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A08-F01',
  'Context tokens',
  'Background, border and shadow tokens.',
  {
    setup: ({ menu }) => {
      menu.style.setProperty(
        '--war-context-bg',
        'var(--war-color-surface-subtle)',
      );
      menu.style.setProperty(
        '--war-context-border',
        'var(--war-color-primary)',
      );
      menu.style.setProperty('--war-context-shadow', 'none');
    },
    code: "menu.style.setProperty('--war-context-bg', 'var(--war-color-surface-subtle)');\nmenu.style.setProperty('--war-context-border', 'var(--war-color-primary)');\nmenu.style.setProperty('--war-context-shadow', 'none');",
  },
);
