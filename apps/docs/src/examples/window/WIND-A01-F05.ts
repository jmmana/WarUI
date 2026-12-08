import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A01-F05',
  title: 'Initial position and size',
  description:
    'Pixels, percent or an anchor such as center, within minimum and maximum limits.',
  expected:
    'The window opens centred at half the width; resizing past the limits is clamped.',
  windows: [
    {
      x: 'center',
      y: 'center',
      width: '50%',
      height: '50%',
      minWidth: 200,
      maxWidth: 420,
    },
  ],
  setup: ({ win, button, log }) => {
    button('resizeTo(9999, 1)', () => {
      win.resizeTo(9999, 1);
      log(JSON.stringify(win.getBounds()));
    });
  },
});
