import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F11',
  title: 'OKLAB and OKLCH',
  expected:
    'Oklab and oklch accept 0.62 and 62% lightness equally. Chroma is not limited on input; colors outside sRGB are clipped for display. Independent OKLab and OKLCH reference vectors for 24 colors are checked in the unit tests.',
  controls: [
    choice('format', 'format', 'oklch', ['oklab', 'oklch']),
    choice('oklchLightnessUnit', 'oklchLightnessUnit', 'percent', [
      'percent',
      'number',
    ]),
    { name: 'text', label: 'Free text', type: 'text', default: '' },
  ],
  setup(e, v, log) {
    e.inputFormat = v.format as typeof e.inputFormat;
    e.format = e.inputFormat;
    e.oklchLightnessUnit = v.oklchLightnessUnit as typeof e.oklchLightnessUnit;
    e.value = String(v.text).trim() || { h: 215, s: 76, v: 96 };
    bindReadout(e, log);
  },
});
