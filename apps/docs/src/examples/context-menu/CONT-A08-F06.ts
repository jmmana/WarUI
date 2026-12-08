import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A08-F06',
  'Elevation, border and width tokens',
  'Width and elevation.',
  {
    setup: ({ menu }) => {
      menu.style.setProperty('--war-context-min-width', '18rem');
      menu.style.setProperty(
        '--war-context-shadow',
        '0 1rem 3rem color-mix(in srgb, CanvasText 35%, transparent)',
      );
    },
    code: "menu.style.setProperty('--war-context-min-width', '18rem');\nmenu.style.setProperty('--war-context-shadow', '0 1rem 3rem color-mix(in srgb, CanvasText 35%, transparent)');",
  },
);
