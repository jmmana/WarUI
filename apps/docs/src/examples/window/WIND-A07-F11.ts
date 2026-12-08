import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A07-F11',
  title: 'Touch and magnification',
  description:
    'Targets grow on touch screens, text scales with the page and content scrolls instead of clipping.',
  expected: 'Switch to large text and roomy targets.',
  windows: [{ resizable: true, grips: true }],
  setup: ({ win, button }) => {
    button('Large', () => {
      win.size = 'large';
      win.density = 'spacious';
    });
    button('Normal', () => {
      win.size = '';
      win.density = 'normal';
    });
  },
});
