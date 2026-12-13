import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F02',
  title: 'Hue and alpha track dragging',
  expected:
    'Dragging the hue track changes only hue and dragging the alpha track changes only alpha; vertical tracks map the top to the maximum.',
  controls: [
    check('alpha', 'showAlpha', true),
    choice('orientation', 'orientation', 'horizontal', [
      'horizontal',
      'vertical',
    ]),
  ],
  setup(e, v, log) {
    e.panels = v.alpha ? ['area', 'hue', 'alpha'] : ['area', 'hue'];
    e.defaultValue = 'hsl(210 70% 50% / 1)';
    e.sliderOrientation = v.orientation as typeof e.sliderOrientation;
    bindReadout(
      e,
      log,
      (x) => `h ${Math.round(x.getColor().h)} a ${x.getColor().a.toFixed(2)}`,
    );
  },
});
