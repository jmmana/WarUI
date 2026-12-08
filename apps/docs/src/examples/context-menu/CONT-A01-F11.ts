import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A01-F11',
  'Modal and non-modal open modes',
  'Modal dims the page and keeps focus inside.',
  {
    setup: ({ menu, log, button }) => {
      button('Toggle modal', () => {
        menu.modal = !menu.modal;
        log(`modal ${menu.modal}`);
      });
    },
    code: "button('Toggle modal', () => { menu.modal = !menu.modal; log(`modal ${menu.modal}`); });",
  },
);
