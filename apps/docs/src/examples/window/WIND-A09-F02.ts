import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A09-F02',
  title: 'Translatable strings',
  description:
    'Every built-in text comes from a catalog and can be overridden per window.',
  expected: 'Switch to Spanish or override one string.',
  windows: [
    {
      keyboardMove: true,
      buttons: 'move minimize maximize close',
      textAlternative: 'visible',
      height: '240',
    },
  ],
  setup: ({ win, button }) => {
    button('Español', () => {
      win.lang = 'es';
    });
    button('English', () => {
      win.lang = 'en';
    });
    button('Override Close', () => {
      win.messages = { windowClose: 'Dismiss' };
    });
  },
});
