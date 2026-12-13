import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F13',
  title: 'CSS gradient output and copy',
  expected:
    'The output field shows the CSS string, which toCSS() returns too. Copy shows feedback and works without the Clipboard API.',
  controls: [
    choice('format', 'outputColorFormat', 'hex', [
      'hex',
      'rgb',
      'hsl',
      'oklch',
    ]),
    numberControl('precision', 'outputPrecision', 2, 0, 4),
    check('minimal', 'outputMinimal', false),
    check('property', 'includeProperty', false),
  ],
  setup(e, v, log, button) {
    e.panels = ['gradient'];
    e.mode = 'gradient';
    e.stops = [
      { color: { h: 195, s: 100, v: 100 }, position: 0 },
      { color: { h: 265, s: 80, v: 100 }, position: 50 },
      { color: { h: 28, s: 90, v: 100 }, position: 100 },
    ];
    e.outputColorFormat = v.format as typeof e.outputColorFormat;
    e.outputPrecision = Number(v.precision);
    e.outputMinimal = Boolean(v.minimal);
    e.includeProperty = Boolean(v.property);
    for (const name of ['copy'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
