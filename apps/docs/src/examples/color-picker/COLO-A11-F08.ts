import {
  bindReadout,
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F08',
  title: 'Opt-in wheel-to-adjust',
  expected:
    'Disabled by default the wheel scrolls the page; enabled it adjusts the track under it and stops at the limits so the page scrolls again.',
  controls: [
    check('wheel', 'wheelAdjust', true),
    numberControl('step', 'wheelStep', 2, 1, 20),
    check('focus', 'wheelRequiresFocus'),
    choice('axis', 'wheelAxis', 'vertical', ['vertical', 'horizontal', 'both']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.wheelAdjust = Boolean(v.wheel);
    e.wheelStep = Number(v.step);
    e.wheelRequiresFocus = Boolean(v.focus);
    e.wheelAxis = v.axis as typeof e.wheelAxis;
    bindReadout(e, log);
  },
});
