import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A09-F08',
  title: 'Switching locale live',
  description:
    'Language and direction change while open, keeping state and focus, with an event.',
  expected: 'Switch while typing in the field.',
  events: ['war-locale-change'],
  windows: [
    {
      textAlternative: 'visible',
      height: '260',
      content: '<input aria-label="Draft" value="kept">',
    },
  ],
  setup: ({ win, button }) => {
    button('Arabic', () => {
      win.dir = 'rtl';
      win.lang = 'ar';
    });
    button('Spanish', () => {
      win.dir = 'ltr';
      win.lang = 'es';
    });
  },
});
