import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { choice, check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F16',
  title: 'Configurable precision and rounding',
  expected:
    'Precision and rounding apply to output only. Half-even rounds 0.125 to 0.12 where half-up rounds it to 0.13, and trimming turns 0.500 into 0.5.',
  controls: [
    {
      name: 'precision',
      label: 'precision',
      type: 'number',
      default: 2,
      min: 0,
      max: 8,
    },
    choice('roundingMode', 'roundingMode', 'half-up', [
      'half-up',
      'half-even',
      'floor',
      'ceil',
      'trunc',
    ]),
    check('trim', 'trimTrailingZeros', true),
    choice('format', 'format', 'hsl', ['hsl', 'hsv', 'oklch', 'lab']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'inputs'];
    e.precision = Number(v.precision);
    e.roundingMode = v.roundingMode as typeof e.roundingMode;
    e.trimTrailingZeros = Boolean(v.trim);
    e.inputFormat = v.format as typeof e.inputFormat;
    e.format = e.inputFormat;
    e.value = { h: 210.125, s: 60.5, v: 80.125 };
    bindReadout(e, log, (el) => JSON.stringify(el.getColor()));
  },
});
