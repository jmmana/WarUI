import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A01-F05',
  'Open and close lifecycle events',
  'Events arrive in order with the reason.',
  {
    setup: ({ menu, log }) => {
      for (const type of [
        'war-before-open',
        'war-after-open',
        'war-before-close',
        'war-after-close',
      ])
        menu.addEventListener(type, () => log(type));
    },
    code: "for (const type of ['war-before-open', 'war-after-open', 'war-before-close', 'war-after-close'])\n  menu.addEventListener(type, () => log(type));",
  },
);
