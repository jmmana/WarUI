import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A11-F03',
  title: 'Incremental updates and pause',
  description: 'Updates reuse the same elements and can be held and released.',
  expected: 'Pause, update the title, then resume.',
  setup: ({ win, button, log }) => {
    let n = 0;
    button('Update', () => {
      win.heading = `Value ${++n}`;
      log(`requested ${n}`);
    });
    button('Pause', () => win.holdUpdates());
    button('Resume', () => win.releaseUpdates());
  },
});
