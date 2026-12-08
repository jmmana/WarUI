import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A04-F10',
  title: 'Busy overlay',
  description:
    'A busy overlay with a message and cancel blocks only this window.',
  expected: 'Start work; cancel it from the window.',
  events: ['war-busy-cancel'],
  windows: [
    { content: '<input aria-label="Name" placeholder="Blocked while busy">' },
  ],
  setup: ({ win, button }) => {
    button('Start work', () => {
      win.busyMessage = 'Importing rows';
      win.busy = true;
    });
  },
});
