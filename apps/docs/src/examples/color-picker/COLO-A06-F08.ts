import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F08',
  title: 'Linear angle control',
  expected:
    'A dial and number input set the angle. Keyword output turns 0, 90, 180 and 270 into side keywords. Shift while dragging snaps to 15 degrees.',
  controls: [
    choice('snap', 'angleSnap', '0', ['0', '15', '45']),
    check('keywords', 'angleKeywords', false),
  ],
  setup(e, v, log, button) {
    e.panels = ['gradient'];
    e.mode = 'gradient';
    e.stops = [
      { color: { h: 195, s: 100, v: 100 }, position: 0 },
      { color: { h: 265, s: 80, v: 100 }, position: 50 },
      { color: { h: 28, s: 90, v: 100 }, position: 100 },
    ];
    e.angleSnap = Number(v.snap);
    e.angleKeywords = Boolean(v.keywords);
    for (const name of ['angleChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
