import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F10',
  title: 'CIE LAB and LCH',
  expected:
    'Lab and lch (D50) are accepted and written in CSS syntax. Lightness takes a number or a percentage; white is lab(100 0 0). Independent D50 reference vectors for 24 colors are checked in the unit tests.',
  controls: [
    choice('format', 'format', 'lab', ['lab', 'lch']),
    {
      name: 'precision',
      label: 'precision',
      type: 'number',
      default: 2,
      min: 0,
      max: 6,
    },
    { name: 'text', label: 'Free text', type: 'text', default: '' },
  ],
  setup(e, v, log) {
    e.inputFormat = v.format as typeof e.inputFormat;
    e.format = e.inputFormat;
    e.precision = Number(v.precision);
    e.value = String(v.text).trim() || { h: 215, s: 76, v: 96 };
    bindReadout(e, log);
  },
});
