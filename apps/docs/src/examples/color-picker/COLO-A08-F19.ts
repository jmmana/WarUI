import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F19',
  title: 'Single-pointer alternatives to dragging',
  expected:
    'A single click sets a value and step buttons move one keyboard step, so no drag is required. Escape or a cancelled pointer reverts a drag unless the behavior is keep.',
  controls: [
    check('click', 'clickToSet', true),
    check('steps', 'showStepButtons', true),
    choice('cancel', 'pointerCancelBehavior', 'revert', ['revert', 'keep']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.showAlpha = true;
    e.defaultValue = { h: 200, s: 60, v: 80 };
    e.clickToSet = Boolean(v.click);
    e.showStepButtons = Boolean(v.steps);
    e.pointerCancelBehavior = v.cancel as typeof e.pointerCancelBehavior;
    e.addEventListener('pointerCancel', () => log('drag reverted'));
  },
});
