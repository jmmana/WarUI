import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F11',
  title: 'Slider layout',
  expected:
    'Vertical hue begins at zero at the top. Up and Right increase values in both orientations. Incompatible positions normalize with a warning. Start/end follow writing direction.',
  controls: [
    choice('orientation', 'Orientation', 'horizontal', [
      'horizontal',
      'vertical',
    ]),
    choice('position', 'Slider position', 'bottom', [
      'bottom',
      'top',
      'start',
      'end',
    ]),
    check('rtl', 'Right to left'),
  ],
  setup(e, v, log, button) {
    e.showAlpha = true;
    e.sliderOrientation = v.orientation as typeof e.sliderOrientation;
    e.sliderPosition = v.position as typeof e.sliderPosition;
    e.dir = v.rtl ? 'rtl' : 'ltr';
    e.addEventListener('valueInput', () => log(e.currentValue));
  },
});
