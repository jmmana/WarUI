import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A11-F08',
  title: 'Empty, loading and invalid states',
  description:
    'Designed empty and loading states, and bad numbers are clamped or ignored.',
  expected: 'Try invalid input and a load.',
  windows: [{ content: '<em slot="empty">No data yet. Press Load.</em>' }],
  setup: ({ win, button, log }) => {
    button('Invalid input', () => {
      win.setBounds({ x: Number.NaN, width: -500 });
      log(JSON.stringify(win.getBounds()));
    });
    button('Load', () => {
      win.busy = true;
      setTimeout(() => {
        win.busy = false;
        win.append('42 rows loaded.');
      }, 900);
    });
  },
});
