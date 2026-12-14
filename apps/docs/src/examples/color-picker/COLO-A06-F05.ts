import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F05',
  title: 'Drag stops with automatic reordering',
  expected:
    'Dragging a handle past a neighbour re-sorts the stops while the dragged stop stays selected. stopMove fires while dragging and stopMoveEnd once on release.',
  controls: [
    choice('snap', 'snapStep', '0', ['0', '1', '5', '10']),
    check('order', 'showOrderList', true),
  ],
  setup(e, v, log, button) {
    e.panels = ['gradient'];
    e.mode = 'gradient';
    e.stops = [
      { color: { h: 0, s: 100, v: 100 }, position: 10 },
      { color: { h: 60, s: 100, v: 100 }, position: 50 },
      { color: { h: 240, s: 100, v: 100 }, position: 90 },
    ];
    e.snapStep = Number(v.snap);
    e.showOrderList = Boolean(v.order);
    for (const name of ['stopMove', 'stopMoveEnd'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
