import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A07-F08',
  'Focus rings on items',
  'Style the ring with tokens.',
  {
    setup: ({ menu }) => {
      menu.style.setProperty(
        '--war-context-focus-ring-color',
        'var(--war-color-danger)',
      );
    },
    code: "menu.style.setProperty('--war-context-focus-ring-color', 'var(--war-color-danger)');",
  },
);
