import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A09-F03',
  'Translatable strings',
  'Built-in texts follow the language and can be overridden.',
  {
    setup: ({ drop, button }) => {
      drop.items = [];
      button('Español', () => {
        drop.lang = 'es';
        void drop.show();
      });
      button('Override', () => {
        drop.messages = { popoverEmpty: 'No actions yet' };
        void drop.show();
      });
    },
    code: "drop.items = [];\nbutton('Español', () => { drop.lang = 'es'; void drop.show(); });\nbutton('Override', () => { drop.messages = { popoverEmpty: 'No actions yet' }; void drop.show(); });",
  },
);
