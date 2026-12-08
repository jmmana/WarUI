import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A11-F01',
  'Lifecycle cleanup',
  'Destroy an open menu: listeners go.',
  {
    setup: ({ menu, log, button }) => {
      button('destroy()', () => {
        log(`before ${menu.diagnostics().listeners}`);
        menu.destroy();
        log(`after ${menu.diagnostics().listeners}`);
      });
    },
    code: "button('destroy()', () => { log(`before ${menu.diagnostics().listeners}`); menu.destroy(); log(`after ${menu.diagnostics().listeners}`); });",
  },
);
