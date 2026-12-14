import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F09',
  title: 'Gradient type switcher',
  expected:
    'Switching type keeps the stops. Radial shows shape and center controls, conic shows the from angle. Returning to linear restores the last angle.',
  controls: [
    choice('type', 'gradientType', 'linear', ['linear', 'radial', 'conic']),
  ],
  setup(e, v, log, button) {
    e.panels = ['gradient'];
    e.mode = 'gradient';
    e.stops = [
      { color: { h: 195, s: 100, v: 100 }, position: 0 },
      { color: { h: 265, s: 80, v: 100 }, position: 50 },
      { color: { h: 28, s: 90, v: 100 }, position: 100 },
    ];
    e.gradientType = v.type as typeof e.gradientType;
    for (const name of ['gradientTypeChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
