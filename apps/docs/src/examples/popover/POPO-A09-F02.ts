import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A09-F02',
  'Translatable strings',
  'Built-in texts follow lang, and each can be overridden.',
  {
    attributes: [
      ['variant', 'confirm'],
      ['heading', '?'],
    ],
    setup: ({ pop, button }) => {
      button('Español', () => {
        pop.lang = 'es';
        void pop.show();
      });
      button('Override', () => {
        pop.messages = {
          popoverConfirm: 'Yes, do it',
          popoverCancel: 'Not now',
        };
        void pop.show();
      });
    },
    code: "button('Español', () => { pop.lang = 'es'; void pop.show(); });\nbutton('Override', () => { pop.messages = { popoverConfirm: 'Yes, do it', popoverCancel: 'Not now' }; void pop.show(); });",
  },
);
