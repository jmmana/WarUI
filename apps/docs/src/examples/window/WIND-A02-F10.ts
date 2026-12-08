import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A02-F10',
  title: 'Maximize, restore and fullscreen',
  description:
    'Maximize to the container, true fullscreen, and Alt+Enter, keeping the previous bounds.',
  expected: 'Use the buttons or Alt+Enter; restore returns to the same place.',
  windows: [{ buttons: 'maximize fullscreen close' }],
  setup: ({ win, button }) => {
    button('maximize()', () => win.maximize());
    button('fullscreen()', () => win.fullscreen());
    button('restore()', () => win.restore());
  },
});
