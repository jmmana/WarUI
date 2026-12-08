import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A10-F01',
  'Plain JavaScript and TypeScript API',
  'Call openAt and listen for war-select.',
  {
    setup: ({ menu, log, button }) => {
      button(
        'openAt(150, 250, {row: 3})',
        () => void menu.openAt(150, 250, { row: 3 }),
      );
      menu.addEventListener('war-select', () =>
        log(JSON.stringify(menu.contextData)),
      );
    },
    code: "button('openAt(150, 250, {row: 3})', () => void menu.openAt(150, 250, { row: 3 }));\nmenu.addEventListener('war-select', () => log(JSON.stringify(menu.contextData)));",
  },
);
