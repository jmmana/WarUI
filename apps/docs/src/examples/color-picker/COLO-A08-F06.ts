import {
  bindAria,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F06',
  title: 'Human-readable color names in aria-valuetext',
  expected:
    'The value text carries a deterministic name built in OKLCH from lightness, chroma and hue family. getColorName returns the same string.',
  controls: [
    choice('mode', 'colorNameMode', 'descriptive', [
      'off',
      'descriptive',
      'nearest-named',
    ]),
    choice('order', 'valueTextOrder', 'value-first', [
      'value-first',
      'name-first',
    ]),
    check('alpha', 'showAlpha', false),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.showAlpha = Boolean(v.alpha);
    e.defaultValue = { h: 30, s: 80, v: 90 };
    e.colorNameMode = v.mode as typeof e.colorNameMode;
    e.valueTextOrder = v.order as typeof e.valueTextOrder;
    bindAria(e, log, 'hue', (picker) => `name ${picker.getColorName()}`);
  },
});
