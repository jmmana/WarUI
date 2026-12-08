import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A11-F11',
  title: 'Fake time and fixed locale',
  description: 'A replaceable clock and a fixed locale make output repeatable.',
  expected: 'Reopen: the described time never changes.',
  windows: [
    {
      open: false,
      lang: 'en-GB',
      timeZone: 'UTC',
      textAlternative: 'visible',
      height: '240',
    },
  ],
  setup: ({ win, button, log }) => {
    win.clock = () => new Date('2026-01-01T09:30:00Z');
    void win.show();
    button('describe()', () => log(win.describe()));
  },
});
