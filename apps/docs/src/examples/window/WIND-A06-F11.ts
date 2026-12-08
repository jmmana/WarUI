import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A06-F11',
  title: 'Layout undo and redo',
  description:
    'Moves and resizes are recorded with a limit; Ctrl+Z and Ctrl+Shift+Z step through them.',
  expected: 'Move the window a few times, then undo.',
  attributes: [['history', true]],
  windows: [
    {
      history: true,
      historyLimit: 10,
      resizable: true,
      buttons: 'minimize close',
    },
  ],
  setup: ({ win, button }) => {
    button('Undo', () => win.undo());
    button('Redo', () => win.redo());
  },
});
