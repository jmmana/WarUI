import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A01-F06',
  'Close on outside interaction',
  'Click elsewhere to dismiss, or turn that off.',
  {
    setup: ({ menu, log, button }) => {
      button('Toggle rule', () => {
        menu.closeOnOutside = !menu.closeOnOutside;
        log(`closeOnOutside ${menu.closeOnOutside}`);
      });
    },
    code: "button('Toggle rule', () => { menu.closeOnOutside = !menu.closeOnOutside; log(`closeOnOutside ${menu.closeOnOutside}`); });",
  },
);
