import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A07-F02',
  title: 'Keyboard map',
  description:
    'Every action has a key and the list is published for help screens.',
  expected: 'Print the map, then use the keys with the window focused.',
  windows: [
    {
      keyboardMove: true,
      closeOnEscape: true,
      content: '<button>Focus me</button>',
    },
  ],
  setup: ({ win, button, log }) => {
    button('keymap', () => {
      for (const entry of win.keymap) log(`${entry.keys}: ${entry.action}`);
    });
  },
});
