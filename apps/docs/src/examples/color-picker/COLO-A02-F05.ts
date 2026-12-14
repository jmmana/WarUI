import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { choice, check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F05',
  title: 'HWB color model',
  expected:
    'hwb(0 0% 0%) is red and hwb(0 60% 60%) is a neutral gray. Output always uses the modern space syntax and an optional slash alpha.',
  controls: [
    choice('hueUnit', 'hueUnit', 'none', [
      'deg',
      'rad',
      'grad',
      'turn',
      'none',
    ]),
    { name: 'text', label: 'Free text', type: 'text', default: '' },
  ],
  setup(e, v, log) {
    e.format = 'hwb';
    e.inputFormat = 'hwb';
    e.showAlpha = true;
    e.hueUnit = v.hueUnit as typeof e.hueUnit;
    e.value = String(v.text).trim() || 'hwb(215 20% 16% / 0.9)';
    bindReadout(e, log);
  },
});
