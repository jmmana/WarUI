import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A08-F04',
  'Accent colour theming',
  'The highlight uses your accent.',
  {
    setup: ({ menu }) => {
      menu.style.setProperty(
        '--war-context-accent',
        'var(--war-color-primary)',
      );
      menu.style.setProperty(
        '--war-context-accent-foreground',
        'var(--war-color-on-primary)',
      );
    },
    code: "menu.style.setProperty('--war-context-accent', 'var(--war-color-primary)');\nmenu.style.setProperty('--war-context-accent-foreground', 'var(--war-color-on-primary)');",
  },
);
