import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A02-F03',
  title: 'Keyboard move and resize',
  description:
    'A move or resize mode driven by arrows, with a visible hint and Escape to cancel.',
  expected:
    'Press Move, use the arrows (Shift for big steps), then Enter or Escape.',
  attributes: [['keyboard-move', true]],
  events: ['war-move', 'war-resize'],
  windows: [{ keyboardMove: true, width: '320', buttons: 'move resize close' }],
});
