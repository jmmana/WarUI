import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F05',
  title: 'Page Up/Down and Home/End navigation',
  expected:
    'Page keys move by pageStep, Home and End reach the limits in one press, and Ctrl+Home or Ctrl+End jump to the area corners when enabled.',
  controls: [
    numberControl('page', 'pageStep', 20, 1, 100),
    choice('axis', 'homeEndAxisInArea', 'saturation', [
      'saturation',
      'brightness',
    ]),
    check('corner', 'areaCornerKeys', true),
  ],
  setup(e, v, log) {
    e.variant = 'square';
    e.panels = ['area', 'hue'];
    e.defaultValue = { h: 120, s: 50, v: 50 };
    e.pageStep = Number(v.page);
    e.homeEndAxisInArea = v.axis as typeof e.homeEndAxisInArea;
    e.areaCornerKeys = Boolean(v.corner);
    e.onKeyStep = (d) => log(`${String(d.key)} on ${String(d.axis)}`);
  },
});
