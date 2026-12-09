import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A02-F08',
  title: 'Inertia and smooth motion',
  description:
    'Optional glide on release and animated programmatic moves, off under reduced motion.',
  expected: 'Flick the title bar; use the button for an animated move.',
  attributes: [
    ['inertia', true],
    ['smooth', true],
  ],
  windows: [{ inertia: true, smooth: true, friction: 0.92 }],
  setup: ({ win, button }) => {
    let right = false;
    button('Animated move', () => {
      right = !right;
      win.moveTo(right ? 300 : 10, 20);
    });
  },
});
