import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F19',
  title: 'Precision input: keyboard steps and pointer modifiers',
  expected:
    'Arrow keys change values by the keyboard step. Shift+Arrow and PageUp/PageDown use the large step. Home and End jump to the axis extremes. Holding the axis-lock modifier while dragging locks movement to the dominant axis after 4 px. Drags never scroll the page.',
  controls: [
    choice('step', 'Keyboard step', '1', ['0.5', '1', '2']),
    choice('large', 'Large step', '10', ['5', '10', '25']),
    choice('lock', 'Axis lock modifier', 'Shift', ['Shift', 'Alt', 'none']),
  ],
  setup(e, v, log) {
    e.keyboardStep = Number(v.step);
    e.largeStep = Number(v.large);
    e.axisLockModifier = v.lock as typeof e.axisLockModifier;
    e.format = 'hsv';
    e.addEventListener('valueInput', () => log(e.currentValue));
  },
});
