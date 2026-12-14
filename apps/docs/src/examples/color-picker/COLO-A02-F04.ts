import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { choice, check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F04',
  title: 'HSV and HSB model',
  expected:
    'The same color is shown as hsv or hsb without changing its value. A badge states that the string is not valid CSS whenever hsv text is displayed.',
  controls: [
    choice('hsvLabel', 'hsvLabel', 'HSV', ['HSV', 'HSB']),
    { name: 'template', label: 'hsvStringTemplate', type: 'text', default: '' },
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'inputs'];
    e.inputFormat = 'hsv';
    e.format = 'hsv';
    e.hsvLabel = v.hsvLabel as typeof e.hsvLabel;
    e.hsvStringTemplate = String(v.template) || undefined;
    e.value = { h: 0, s: 100, v: 100 };
    bindReadout(e, log);
  },
});
