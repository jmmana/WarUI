import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F07',
  title: 'Numeric stop position input',
  expected:
    'The position field shows the selected stop and accepts exact values. Invalid input reverts on blur. In px mode values are taken against the gradient length.',
  controls: [
    choice('unit', 'positionUnit', '%', ['%', 'px']),
    numberControl('precision', 'positionPrecision', 1, 0, 2),
  ],
  setup(e, v, log, button) {
    e.panels = ['gradient'];
    e.mode = 'gradient';
    e.stops = [
      { color: { h: 195, s: 100, v: 100 }, position: 0 },
      { color: { h: 265, s: 80, v: 100 }, position: 50 },
      { color: { h: 28, s: 90, v: 100 }, position: 100 },
    ];
    e.positionUnit = v.unit as typeof e.positionUnit;
    e.gradientLength = 200;
    e.positionPrecision = Number(v.precision);
    for (const name of ['stopMove'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
