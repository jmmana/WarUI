import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F10',
  title: 'disabled state',
  expected:
    'A disabled picker leaves the tab order and the form submission, and follows an ancestor fieldset that is disabled.',
  controls: [check('disabled', 'disabled', true)],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.name = 'accent';
    e.defaultValue = 'hsl(90, 50%, 40%)';
    e.disabled = Boolean(v.disabled);
    log(`form value: ${String(e.formValue)}`);
  },
});
