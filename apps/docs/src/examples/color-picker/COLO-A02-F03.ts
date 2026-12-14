import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { choice, check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F03',
  title: 'HSL and HSLA',
  expected:
    'A turn hue is accepted and re-expressed in the chosen unit, so 180deg becomes 0.5turn. Hue above 360 wraps and negative hue normalizes.',
  controls: [
    choice('hueUnit', 'hueUnit', 'deg', ['deg', 'rad', 'grad', 'turn', 'none']),
    choice('hslSyntax', 'hslSyntax', 'modern', ['legacy', 'modern']),
    { name: 'text', label: 'Free text', type: 'text', default: '' },
  ],
  setup(e, v, log) {
    e.format = 'hsl';
    e.inputFormat = 'hsl';
    e.hueUnit = v.hueUnit as typeof e.hueUnit;
    e.hslSyntax = v.hslSyntax as typeof e.hslSyntax;
    e.value = String(v.text).trim() || 'hsl(215 64% 53%)';
    bindReadout(e, log);
  },
});
