import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A06-F05',
  title: 'Local usage hooks',
  description:
    'Interaction events and local counters the host may read; the library sends nothing.',
  expected: 'Move or close the window and read the statistics.',
  events: ['war-interaction'],
  setup: ({ win, button, log }) => {
    button('getStats()', () => log(JSON.stringify(win.getStats())));
    button('resetStats()', () => win.resetStats());
  },
});
