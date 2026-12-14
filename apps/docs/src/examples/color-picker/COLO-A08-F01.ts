import {
  bindAria,
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F01',
  title: 'Hue slider with WAI-ARIA slider semantics',
  expected:
    'The hue strip is one slider with min 0, max 360 and an integer aria-valuenow. The name follows hueLabel; ariaLabelledBy wins over hueLabel.',
  controls: [
    numberControl('hue', 'hue', 210, 0, 360),
    textControl('label', 'hueLabel', 'Hue'),
    check('labelledby', 'ariaLabelledBy', false),
    choice('orientation', 'sliderOrientation', 'horizontal', [
      'horizontal',
      'vertical',
    ]),
  ],
  markup: () => '<span id="hue-name">Tone</span>',
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.value = { h: Number(v.hue), s: 70, v: 80 };
    e.hueLabel = String(v.label);
    e.ariaLabelledBy = v.labelledby ? 'hue-name' : undefined;
    e.sliderOrientation = v.orientation as typeof e.sliderOrientation;
    bindAria(e, log, 'hue');
  },
});
