import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F12',
  title: 'Repeating gradients',
  expected:
    'The repeating switch prefixes the function name. The pattern length rescales all stops while keeping their spacing.',
  controls: [
    check('repeating', 'repeating', true),
    choice('type', 'gradientType', 'linear', ['linear', 'radial', 'conic']),
  ],
  setup(e, v, log, button) {
    e.panels = ['gradient'];
    e.mode = 'gradient';
    e.stops = [
      { color: { h: 48, s: 92, v: 96 }, position: 0 },
      { color: { h: 0, s: 0, v: 13 }, position: 100 },
    ];
    e.gradientType = v.type as typeof e.gradientType;
    e.angle = 45;
    e.repeating = Boolean(v.repeating);
    for (const name of ['repeatingChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
