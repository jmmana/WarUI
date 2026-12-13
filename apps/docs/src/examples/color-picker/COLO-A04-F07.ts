import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F07',
  title: 'Swatch-only mode',
  expected:
    'Only the swatches render, with no spectrum, sliders or text input. Turning the mode off and on keeps the value, and an empty list shows a message.',
  controls: [check('only', 'swatchOnly', true), check('empty', 'no swatches')],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [0, 40, 80, 150, 200, 250, 290, 330].map((h, i) => ({
      color: { h, s: 70, v: 85 },
      label: `Swatch ${i + 1}`,
    }));
    e.swatchColumns = 4;
    e.panels = ['area', 'hue', 'inputs', 'swatches'];
    e.swatchOnly = Boolean(v.only);
    if (v.empty) e.swatches = [];
    e.addEventListener('valueChange', () =>
      log(`valueChange ${e.currentValue}`),
    );
  },
});
