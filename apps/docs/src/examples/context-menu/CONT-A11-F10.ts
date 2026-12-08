import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A11-F10',
  'Idempotent rapid calls',
  'Many calls end in one consistent state.',
  {
    setup: ({ menu, log, button }) => {
      button('open x5', () => {
        for (let i = 0; i < 5; i++) void menu.openAt(150, 250);
        setTimeout(() => log(`opens: ${menu.getStats().opens}`), 300);
      });
      button('close x5', () => {
        for (let i = 0; i < 5; i++) void menu.hide();
        setTimeout(() => log(`closes: ${menu.getStats().closes}`), 300);
      });
    },
    code: "button('open x5', () => { for (let i = 0; i < 5; i++) void menu.openAt(150, 250); setTimeout(() => log(`opens: ${menu.getStats().opens}`), 300); });\nbutton('close x5', () => { for (let i = 0; i < 5; i++) void menu.hide(); setTimeout(() => log(`closes: ${menu.getStats().closes}`), 300); });",
  },
);
