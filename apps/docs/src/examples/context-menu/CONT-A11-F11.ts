import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A11-F11',
  'Diagnostics for invalid coordinates',
  'openAt refuses invalid numbers and warns.',
  {
    setup: ({ menu, log, button }) => {
      button(
        'openAt(NaN, 0)',
        () =>
          void menu.openAt(Number.NaN, 0).then((ok) => log(`opened: ${ok}`)),
      );
    },
    code: "button('openAt(NaN, 0)', () => void menu.openAt(Number.NaN, 0).then((ok) => log(`opened: ${ok}`)));",
  },
);
