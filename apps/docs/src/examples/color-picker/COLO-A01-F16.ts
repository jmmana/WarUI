import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F16',
  title: 'Hue wheel variant',
  expected:
    'Dragging around the wheel changes hue (0 degrees at the top, clockwise); dragging toward the centre lowers saturation. The brightness slider dims the whole wheel. Switching variants keeps the same color.',
  controls: [
    choice('variant', 'Variant', 'wheel', [
      'square',
      'wheel',
      'ring',
      'triangle',
    ]),
    check('slider', 'Show value slider', true),
    check('alpha', 'Show alpha'),
  ],
  setup(e, v, log) {
    e.variant = v.variant as typeof e.variant;
    e.wheelValueSlider = Boolean(v.slider);
    e.showAlpha = Boolean(v.alpha);
    e.defaultValue = '#f97316';
    e.addEventListener('valueInput', () => log(e.currentValue));
  },
});
