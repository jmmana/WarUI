import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F04',
  title: 'Arrow key stepping with configurable small and fine steps',
  expected:
    'Arrows move by keyboardStep, Shift by the multiplier and Alt by fineStep. Every key press is logged with its axis and exact value.',
  controls: [
    numberControl('step', 'keyboardStep', 1, 0.1, 20),
    numberControl('multiplier', 'shiftStepMultiplier', 10, 1, 50),
    check('fine', 'fineStep 0.1', true),
    check('wrap', 'wrapHue', false),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.defaultValue = { h: 120, s: 60, v: 70 };
    e.keyboardStep = Number(v.step);
    e.shiftStepMultiplier = Number(v.multiplier);
    e.fineStep = v.fine ? 0.1 : undefined;
    e.wrapHue = Boolean(v.wrap);
    e.onKeyStep = (d) =>
      log(`${String(d.key)} ${String(d.axis)} step ${String(d.step)}`);
  },
});
