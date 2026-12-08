import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A01-F07',
  title: 'Programmatic control',
  description:
    'Typed methods move, resize, focus, minimize and close; invalid input is ignored.',
  expected: 'Each button calls one method; events are marked programmatic.',
  events: ['war-move', 'war-resize', 'war-window-state-change'],
  setup: ({ win, button }) => {
    button('moveTo(20, 20)', () => win.moveTo(20, 20));
    button('resizeTo(320, 220)', () => win.resizeTo(320, 220));
    button('moveTo(NaN, 90)', () => win.moveTo(Number.NaN, 90));
    button('focus()', () => win.focus());
    button('minimize()', () => win.minimize());
    button('restore()', () => win.restore());
  },
});
