import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F13',
  title: 'Analogous harmony with adjustable spread',
  expected:
    'Analogous colors are spaced by the chosen angle on both sides of the base hue.',
  controls: [
    numberControl('angle', 'analogousAngle', 30, 5, 90),
    numberControl('count', 'analogousCount', 4, 1, 8),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.harmonies = ['analogous'];
    e.analogousAngle = Number(v.angle);
    e.analogousCount = Number(v.count);
    for (const name of ['harmonySelect'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
