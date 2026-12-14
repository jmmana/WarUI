import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F04',
  title: 'Clearable behavior',
  expected:
    'A clear button on the trigger, Delete or Backspace on the focused trigger and clear() all return the value to empty with reason clear. The control hides when the value is already empty.',
  controls: [
    check('clearable', 'clearable', true),
    textControl('label', 'clearLabel', 'Clear color'),
  ],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.defaultValue = 'hsl(173, 58%, 39%)';
    e.clearable = Boolean(v.clearable);
    e.clearLabel = String(v.label);
    for (const name of ['valueChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    button('Call clear()', () => e.clear());
  },
});
