import {
  bindReadout,
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F06',
  title: 'Fine-adjust and coarse-adjust drag modifiers',
  expected:
    'Holding the modifier mid-drag slows or speeds the thumb from that point on without jumping; none disables the feature.',
  controls: [
    choice('fine', 'fineAdjustModifier', 'shift', [
      'shift',
      'alt',
      'ctrl',
      'meta',
      'none',
    ]),
    numberControl('factor', 'fineAdjustFactor', 0.1, 0.05, 0.5),
    check('coarse', 'coarse modifier (alt)'),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.axisLockModifier = 'Alt';
    e.fineAdjustModifier = v.fine as typeof e.fineAdjustModifier;
    e.fineAdjustFactor = Number(v.factor);
    e.coarseAdjustModifier = v.coarse ? 'alt' : 'none';
    e.coarseAdjustFactor = 3;
    bindReadout(
      e,
      log,
      (x) => `s ${x.getColor().s.toFixed(1)} v ${x.getColor().v.toFixed(1)}`,
    );
  },
});
